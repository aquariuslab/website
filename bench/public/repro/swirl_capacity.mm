#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#include <cstdint>
#include <cstdio>
#include <vector>
#include <stdexcept>

// One complete 20-bit label sweep. The tracker takes no guest stride or program.
// The two dispatches materialize coordinates before recovering the label.
static const char *metalCode = R"metal(
#include <metal_stdlib>
using namespace metal;
uint referencePhase(uint q) { return q * 2654435761u + 28633115u; }
kernel void writePosition(device float2 *positions [[buffer(0)]], uint q [[thread_position_in_grid]]) {
    uint phase = referencePhase(q) + (q << 12);
    uint quad = (phase + 0x20000000u) >> 30;
    int residual = as_type<int>(phase - (quad << 30));
    float r = float(residual) * 1.4629180792671596e-9f;
    float r2 = r * r;
    float s0 = fma(-1.950396313e-04f,r2,8.332036330e-03f);
    s0=fma(s0,r2,-1.666665069e-01f); s0=fma(s0,r2,9.999999969e-01f)*r;
    float c0=fma(2.437988041e-05f,r2,-1.388661913e-03f);
    c0=fma(c0,r2,4.166661575e-02f); c0=fma(c0,r2,-5.000000000e-01f);
    c0=fma(c0,r2,1.000000000e+00f);
    float sn=(quad&1u)?c0:s0, cs=(quad&1u)?-s0:c0;
    if(quad&2u){sn=-sn; cs=-cs;}
    float radius=sqrt(0.11f+0.77f*float((q*2891336453u)>>9)/8388608.0f);
    positions[q]=radius*float2(sn,cs);
}
kernel void readAndAdvance(device const float2 *positions [[buffer(0)]], device uint *next [[buffer(1)]],
                           uint q [[thread_position_in_grid]]) {
    float2 p=positions[q]; float x=p.y,y=p.x;
    float ax=abs(x),ay=abs(y), invnorm=rsqrt(fma(x,x,y*y));
    float mn=min(ax,ay)*invnorm,s=mn*mn;
    float t=fma(7.653258400e+07f,s,-6.428676800e+07f);
    t=fma(t,s,5.347457200e+07f);t=fma(t,s,1.081940600e+07f);
    t=fma(t,s,3.187889800e+07f);t=fma(t,s,5.117748800e+07f);
    t=fma(t,s,1.139297760e+08f);t=fma(t,s,6.835652480e+08f);
    uint measured=uint(int(rint(t*mn)));
    if(ay>ax) measured=0x40000000u-measured;
    if(x<0.0f) measured=0x80000000u-measured;
    if(y<0.0f) measured=0u-measured;
    uint recovered=((measured-referencePhase(q)+2048u)>>12)&0xfffffu;
    next[q]=(recovered+7u)&0xfffffu;
}
)metal";

int main() {
    @autoreleasepool {
        constexpr uint32_t N=1u<<20, mask=N-1;
        id<MTLDevice> device=MTLCreateSystemDefaultDevice();
        if(!device) {fprintf(stderr,"No local Metal device.\n");return 2;}
        NSError *error=nil;
        MTLCompileOptions *options=[MTLCompileOptions new];
        options.mathMode=MTLMathModeSafe;
        id<MTLLibrary> library=[device newLibraryWithSource:[NSString stringWithUTF8String:metalCode]
                                                  options:options error:&error];
        if(!library) {fprintf(stderr,"%s\n",error.description.UTF8String);return 2;}
        id<MTLCommandQueue> queue=[device newCommandQueue];
        id<MTLBuffer> positions=[device newBufferWithLength:sizeof(float)*2*N options:MTLResourceStorageModePrivate];
        id<MTLBuffer> result=[device newBufferWithLength:sizeof(uint32_t)*N options:MTLResourceStorageModeShared];
        if(!positions || !result || !queue) {fprintf(stderr,"Metal allocation failed.\n");return 2;}
        id<MTLCommandBuffer> cmd=[queue commandBuffer];
        for (NSString *entry in @[@"writePosition",@"readAndAdvance"]) {
            id<MTLComputePipelineState> pipeline=[device newComputePipelineStateWithFunction:[library newFunctionWithName:entry] error:&error];
            if(!pipeline) {fprintf(stderr,"%s\n",error.description.UTF8String);return 2;}
            id<MTLComputeCommandEncoder> encoder=[cmd computeCommandEncoder];
            [encoder setComputePipelineState:pipeline];
            [encoder setBuffer:positions offset:0 atIndex:0];
            if([entry isEqualToString:@"readAndAdvance"]) [encoder setBuffer:result offset:0 atIndex:1];
            [encoder dispatchThreads:MTLSizeMake(N,1,1) threadsPerThreadgroup:MTLSizeMake(256,1,1)];
            [encoder endEncoding];
        }
        [cmd commit]; [cmd waitUntilCompleted];
        if(cmd.status!=MTLCommandBufferStatusCompleted) {fprintf(stderr,"%s\n",cmd.error.description.UTF8String);return 2;}
        const uint32_t *qNext=static_cast<const uint32_t*>([result contents]);
        // Independent oracle: construct the full reflected Gray sequence by reflection.
        std::vector<uint32_t> gray(N,0),rank(N,0);
        for(uint32_t width=1;width<N;width*=2)
            for(uint32_t j=0;j<width;j++) gray[width+j]=gray[width-1-j]|width;
        uint32_t edgesWrong=0,rawWrong=0;
        for(uint32_t j=0;j<N;j++){
            rank[gray[j]]=j;
            edgesWrong+=__builtin_popcount(gray[j]^gray[(j+1)&mask])!=1;
            rawWrong+=qNext[j]!=((j+7)&mask);
        }
        auto inverse=[mask](uint32_t odd){
            uint32_t inv=1;
            for(int i=0;i<5;i++) inv*=2u-odd*inv;
            return inv&mask;
        };
        auto grayWord=[](uint32_t t){return t^(t>>1);};
        auto grayRank=[](uint32_t w){for(unsigned k=1;k<20;k*=2) w^=w>>k;return w;};
        const uint32_t inv7=inverse(7u);
        printf("{\"device\":\"%s\",\"test\":\"isolated Pass H swirl channel; materialized float2; one sweep reused\",",device.name.UTF8String);
        printf("\"gpu_sweeps\":1,\"compute_dispatches\":2,\"positions\":%u,\"geometry_mismatches\":%u,\"gray_edges_wrong\":%u,\"strides\":[",N,rawWrong,edgesWrong);
        bool first=true; uint32_t totalWrong=edgesWrong+rawWrong;
        for(uint32_t stride:{1u,1001u,1000001u}) {
            const uint32_t enc=7u*inverse(stride)&mask,dec=stride*inv7&mask;
            uint32_t wrong=0,roundtripWrong=0,backwardWrong=0;
            std::vector<uint8_t> used(N,0);
            uint32_t duplicates=0;
            for(uint32_t input=0;input<N;input++) {
                uint32_t q=grayRank(input)*enc&mask;
                duplicates+=used[q]++; 
                uint32_t observed=grayWord(dec*qNext[q]&mask);
                wrong+=observed!=gray[(rank[input]+stride)&mask];
                roundtripWrong+=grayWord(dec*q&mask)!=input;
                backwardWrong+=gray[(rank[observed]-stride)&mask]!=input;
            }
            totalWrong+=wrong+duplicates+roundtripWrong+backwardWrong;
            if(!first) printf(",");
            first=false;
            printf("{\"steps_represented\":%u,\"all_inputs\":%u,\"endpoint_mismatches\":%u,\"duplicate_encodings\":%u,\"encoding_roundtrip_errors\":%u,\"inverse_errors\":%u}",
                   stride,N,wrong,duplicates,roundtripWrong,backwardWrong);
        }
        printf("],\"examples_from_gray_zero\":[%u,%u,%u]}\n",gray[1],gray[1001],gray[1000001]);
        return totalWrong?1:0;
    }
}
