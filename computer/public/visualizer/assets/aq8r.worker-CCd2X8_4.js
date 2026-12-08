(function(){"use strict";const g={LDI:0,ADD:1,SUB:2,AND:3,XOR:4,OR:5,ADDI:6,CMPI:7,LD:8,ST:9,LDR:10,STR:11,JMP:12,JAL:13,BR:14,MISC:15},X={BEQ:0,BNE:1,BCS:2,BCC:3},k={RET:0,MOV:1,SHR:2,SHL:3,CMP:4,HALT:5,LDROM:6},v={TERM_OUT:240,TERM_IN:241,TERM_STAT:242,PROG_ADDR:243,PROG_HI:244,PROG_LO:245},Y=2048,Ft=256,E=2048,M=240;function T(t,e,s,n=0){return(t&15)<<12|(e&3)<<10|(s&3)<<8|n&255}function Nt(t,e){return(t&15)<<12|e&4095}function As(t,e){return(g.BR&15)<<12|(t&15)<<8|e&255}function F(t,e=0,s=0){return(g.MISC&15)<<12|(e&3)<<10|(s&3)<<8|t&15}function Ds(t){const e=new Uint16Array(E);return t&&e.set(t.subarray(0,Math.min(t.length,E))),{rom:e,progRam:new Uint16Array(Ft),ram:new Uint8Array(M),rxQueue:[],txBuffer:[],progAddr:0,progHi:0}}function Is(t,e,s=!0){const n=e&255;return n<M?t.ram[n]:n===v.TERM_IN?t.rxQueue.length===0?0:s?t.rxQueue.shift()&255:t.rxQueue[0]&255:n===v.TERM_STAT?(t.rxQueue.length>0?1:0)|2:0}function Ss(t,e,s){const n=e&255,r=s&255;if(n<M){t.ram[n]=r;return}if(n===v.TERM_OUT)t.txBuffer.push(r),t.onTxByte?.(r);else if(n===v.PROG_ADDR)t.progAddr=r;else if(n===v.PROG_HI)t.progHi=r;else if(n===v.PROG_LO){const c=(t.progHi&255)<<8|r;t.progRam[t.progAddr&255]=c,t.progAddr=t.progAddr+1&255}}function L(t,e){const s=/^r([0-3])$/i.exec(t.trim());if(!s)throw new Error(`Line ${e}: expected register R0..R3, got "${t}"`);return Number(s[1])}function w(t,e,s,n=!1){const r=t.trim();if(/^'.'$/.test(r))return r.charCodeAt(1);if(/^'\\n'$/.test(r))return 10;if(/^'\\r'$/.test(r))return 13;if(/^'\\0'$/.test(r))return 0;if(/^0x[0-9a-f]+$/i.test(r))return parseInt(r.slice(2),16);if(/^-?[0-9]+$/.test(r))return parseInt(r,10);if(r in e)return e[r];if(n)return 0;throw new Error(`Line ${s}: unknown symbol or number "${r}"`)}function K(t,e){const s=t.trim();if(!s.startsWith("[")||!s.endsWith("]"))throw new Error(`Line ${e}: expected bracketed address [..], got "${s}"`);return s.slice(1,-1).trim()}function Bs(t){const e=[];let s="",n=!1,r="";for(let c=0;c<t.length;c++){const R=t[c];n?(s+=R,R==="\\"&&c+1<t.length?s+=t[++c]:R===r&&(n=!1)):R==='"'||R==="'"?(n=!0,r=R,s+=R):R===","?(s.trim().length>0&&e.push(s.trim()),s=""):s+=R}return s.trim().length>0&&e.push(s.trim()),e}function gs(t){let e=!1,s="";for(let n=0;n<t.length;n++){const r=t[n];if(e)r==="\\"?n++:r===s&&(e=!1);else if(r==='"'||r==="'")e=!0,s=r;else if(r===";")return t.slice(0,n)}return t}function Dt(t,e){const s=t.trim();if(!s.startsWith('"')||!s.endsWith('"'))throw new Error(`Line ${e}: expected quoted string, got "${s}"`);const n=[];for(let r=1;r<s.length-1;r++)if(s[r]==="\\"&&r+1<s.length-1){const c=s[++r];c==="n"?n.push(10):c==="r"?n.push(13):c==="t"?n.push(9):c==="0"?n.push(0):n.push(c.charCodeAt(0))}else n.push(s.charCodeAt(r)&255);return n}function Qt(t,e=0){const s=t.split(/\r?\n/),n={},r=[];let c=e,R=e;for(let o=0;o<s.length;o++){const i=o+1;let _=gs(s[o]).trim();if(!_)continue;for(;;){const m=/^([A-Za-z_][A-Za-z0-9_]*)\s*:(.*)$/.exec(_);if(!m)break;n[m[1]]=c,_=m[2].trim()}if(!_)continue;const l=/^(\.?[A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(_);if(!l)throw new Error(`Line ${i}: cannot parse "${_}"`);const S=l[1].toUpperCase(),C=(l[2]??"").trim();if(S===".ORG"){c=w(C,n,i,!1);continue}const p=C?Bs(C):[];r.push({lineNo:i,op:S,args:p,pc:c});let x=1;S===".DW"||S===".DB"?x=p.length:S===".ASCII"?x=Dt(C,i).length:S===".ASCIZ"&&(x=Dt(C,i).length+1),c+=x,c>R&&(R=c)}const h=Math.max(0,R-e),u=new Uint16Array(h);for(const o of r){const{lineNo:i,op:_,args:l,pc:S}=o,C=S-e;if(C<0)throw new Error(`Line ${i}: address below origin ${e}`);const p=(x,m=0)=>{u[C+m]=x&65535};switch(_){case".DW":case".DB":{for(let x=0;x<l.length;x++)p(w(l[x],n,i),x);break}case".ASCII":case".ASCIZ":{const x=Dt(l.join(", "),i);for(let m=0;m<x.length;m++)p(x[m],m);_===".ASCIZ"&&p(0,x.length);break}case"LDI":p(T(g.LDI,L(l[0],i),0,w(l[1],n,i)));break;case"ADD":p(T(g.ADD,L(l[0],i),L(l[1],i)));break;case"SUB":p(T(g.SUB,L(l[0],i),L(l[1],i)));break;case"AND":p(T(g.AND,L(l[0],i),L(l[1],i)));break;case"XOR":p(T(g.XOR,L(l[0],i),L(l[1],i)));break;case"OR":p(T(g.OR,L(l[0],i),L(l[1],i)));break;case"ADDI":p(T(g.ADDI,L(l[0],i),0,w(l[1],n,i)));break;case"CMPI":p(T(g.CMPI,L(l[0],i),0,w(l[1],n,i)));break;case"LD":{const x=L(l[0],i),m=K(l[1],i);/^r[0-3]$/i.test(m)?p(T(g.LDR,x,L(m,i))):p(T(g.LD,x,0,w(m,n,i)));break}case"ST":{const x=L(l[0],i),m=K(l[1],i);/^r[0-3]$/i.test(m)?p(T(g.STR,x,L(m,i))):p(T(g.ST,x,0,w(m,n,i)));break}case"LDR":p(T(g.LDR,L(l[0],i),L(K(l[1],i),i)));break;case"STR":p(T(g.STR,L(l[0],i),L(K(l[1],i),i)));break;case"JMP":p(Nt(g.JMP,w(l[0],n,i)));break;case"JAL":case"CALL":p(Nt(g.JAL,w(l[0],n,i)));break;case"BEQ":case"BZ":case"BNE":case"BNZ":case"BCS":case"BGE":case"BCC":case"BLT":{const m=w(l[0],n,i)-(S+1);if(m<-128||m>127)throw new Error(`Line ${i}: branch target "${l[0]}" out of range (rel=${m})`);const J=_==="BEQ"||_==="BZ"?X.BEQ:_==="BNE"||_==="BNZ"?X.BNE:_==="BCS"||_==="BGE"?X.BCS:X.BCC;p(As(J,m));break}case"RET":p(F(k.RET));break;case"MOV":p(F(k.MOV,L(l[0],i),L(l[1],i)));break;case"SHR":p(F(k.SHR,L(l[0],i)));break;case"SHL":p(F(k.SHL,L(l[0],i)));break;case"CMP":p(F(k.CMP,L(l[0],i),L(l[1],i)));break;case"HALT":p(F(k.HALT));break;case"LDROM":p(F(k.LDROM,L(l[0],i)));break;case"NOP":p(F(k.MOV,0,0));break;default:throw new Error(`Line ${i}: unknown opcode "${_}"`)}}return{words:u,origin:e,labels:n}}const Cs=Qt(`
; --- Boot ---
boot:
  JAL print_banner

main_loop:
  JAL print_prompt
  JAL read_line

  ; Skip leading spaces in line buffer (0x80)
  LDI R1, 0x80
  ST  R1, [0x44]
  JAL skip_spaces

  ; Empty line?
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, 0
  BEQ main_loop

  ; Check if starts with digit '0'..'9' -> arithmetic expression: <a> <op> <b>
  CMPI R0, '0'
  BCC check_cmds
  CMPI R0, ':'        ; '9' + 1
  BCS check_cmds
  JMP cmd_arith

check_cmds:
  ; Dispatch on first character (e=echo, f=fib, p=peek/poke, r=run, h/?=help)
  CMPI R0, 'e'
  BEQ do_echo
  CMPI R0, 'f'
  BEQ do_fib
  CMPI R0, 'p'
  BEQ check_p
  CMPI R0, 'r'
  BEQ do_run
  CMPI R0, 'h'
  BEQ do_help
  CMPI R0, '?'
  BEQ do_help
  JMP cmd_unknown

do_echo:
  JMP cmd_echo
do_fib:
  JMP cmd_fib
do_run:
  JMP cmd_run
do_help:
  JMP cmd_help

check_p:
  ADDI R1, 1
  LDR R0, [R1]
  CMPI R0, 'e'        ; "peek"
  BEQ do_peek
  CMPI R0, 'o'        ; "poke"
  BEQ do_poke
  JMP cmd_unknown
do_peek:
  JMP cmd_peek
do_poke:
  JMP cmd_poke

; --- echo <text> ---
cmd_echo:
  JAL skip_word
  JAL skip_spaces
  LD  R1, [0x44]
echo_lp:
  LDR R0, [R1]
  CMPI R0, 0
  BEQ echo_done
  ST  R0, [0xF0]
  ADDI R1, 1
  JMP echo_lp
echo_done:
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- fib [n] ---
cmd_fib:
  JAL skip_word
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, 0
  BNE fib_has_n
  LDI R0, 14          ; default 14 terms: 0 1 1 2 3 5 8 13 21 34 55 89 144 233
  JMP fib_start
fib_has_n:
  JAL parse_num
  CMPI R0, 0
  BNE fib_start
  LDI R0, 1
fib_start:
  ST  R0, [0x4A]      ; FIB_N
  LDI R0, 0
  ST  R0, [0x48]      ; FIB_A = 0
  LDI R0, 1
  ST  R0, [0x49]      ; FIB_B = 1
fib_loop:
  LD  R0, [0x48]
  JAL print_dec
  LD  R0, [0x4A]
  ADDI R0, 255        ; N--
  ST  R0, [0x4A]
  BEQ fib_done
  LDI R0, ' '
  ST  R0, [0xF0]
  ; Step (A, B) -> (B, A + B mod 256)
  LD  R0, [0x48]
  LD  R1, [0x49]
  MOV R2, R0
  ADD R2, R1
  ST  R1, [0x48]
  ST  R2, [0x49]
  JMP fib_loop
fib_done:
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- peek <addr> ---
cmd_peek:
  JAL skip_word
  JAL parse_num       ; R0 = addr
  MOV R1, R0
  LDR R0, [R1]        ; R0 = MEM[addr]
  ST  R0, [0x45]
  JAL print_hex_pref
  LDI R0, ' '
  ST  R0, [0xF0]
  LDI R0, '('
  ST  R0, [0xF0]
  LD  R0, [0x45]
  JAL print_dec
  LDI R0, ')'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- poke <addr> <val> ---
cmd_poke:
  JAL skip_word
  JAL parse_num
  ST  R0, [0x45]      ; addr
  JAL parse_num
  ST  R0, [0x46]      ; val
  LD  R1, [0x45]
  STR R0, [R1]        ; MEM[addr] = val
  LDI R0, 'o'
  ST  R0, [0xF0]
  LDI R0, 'k'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- arithmetic: <a> <op> <b> ---
cmd_arith:
  JAL parse_num
  ST  R0, [0x45]      ; ARG1
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]        ; OP char
  CMPI R0, 0
  BEQ arith_single
  ST  R0, [0x47]
  ADDI R1, 1
  ST  R1, [0x44]
  JAL parse_num
  ST  R0, [0x46]      ; ARG2

  LD  R0, [0x45]      ; R0 = ARG1
  LD  R1, [0x46]      ; R1 = ARG2
  LD  R2, [0x47]      ; R2 = op
  CMPI R2, '+'
  BEQ op_add
  CMPI R2, '-'
  BEQ op_sub
  CMPI R2, '^'
  BEQ op_xor
  CMPI R2, '&'
  BEQ op_and
  CMPI R2, '|'
  BEQ op_or
  JMP cmd_unknown

op_add:
  ADD R0, R1
  JMP arith_print
op_sub:
  SUB R0, R1
  JMP arith_print
op_xor:
  XOR R0, R1
  JMP arith_print
op_and:
  AND R0, R1
  JMP arith_print
op_or:
  OR  R0, R1
  JMP arith_print

arith_single:
  LD  R0, [0x45]
arith_print:
  ST  R0, [0x45]
  JAL print_dec
  LDI R0, ' '
  ST  R0, [0xF0]
  LDI R0, '('
  ST  R0, [0xF0]
  LD  R0, [0x45]
  JAL print_hex_pref
  LDI R0, ')'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; --- run <hex4> [hex4 ...] -> writes user code to 0x800.. via MMIO 0xF3..0xF5 & calls JAL 0x800 ---
cmd_run:
  JAL skip_word
  LDI R0, 0
  ST  R0, [0xF3]      ; PROG_ADDR = 0
run_parse_lp:
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, 0
  BEQ run_exec
  ; Parse 4 hex digits -> high byte (0xF4), low byte (0xF5)
  JAL parse_hex_byte
  ST  R0, [0xF4]      ; PROG_HI
  JAL parse_hex_byte
  ST  R0, [0xF5]      ; PROG_LO (commits word & increments PROG_ADDR)
  JMP run_parse_lp
run_exec:
  ; Append safety RET (0xF000) after user words so return to monitor is guaranteed
  LDI R0, 0xF0
  ST  R0, [0xF4]
  LDI R0, 0x00
  ST  R0, [0xF5]
  JAL 0x800
  JMP main_loop

; --- help ---
cmd_help:
  JAL print_help
  JMP main_loop

cmd_unknown:
  LDI R0, '?'
  ST  R0, [0xF0]
  LDI R0, 10
  ST  R0, [0xF0]
  JMP main_loop

; ============================================================================
; Subroutines (clean 4-level NAND latch hardware call stack!)
; ============================================================================

; Read one line from TERM_IN (0xF1) into RAM 0x80..0xDF with echo & backspace
read_line:
  LDI R1, 0x80        ; buffer cursor
rl_wait:
  LD  R0, [0xF2]      ; TERM_STAT
  LDI R2, 1
  AND R0, R2
  BEQ rl_wait
  LD  R0, [0xF1]      ; TERM_IN
  ; Enter (CR=13 or LF=10)?
  CMPI R0, 13
  BEQ rl_enter
  CMPI R0, 10
  BEQ rl_enter
  ; Backspace (8 or 127)?
  CMPI R0, 8
  BEQ rl_bs
  CMPI R0, 127
  BEQ rl_bs
  ; Ignore control chars < 32
  CMPI R0, 32
  BCC rl_wait
  ; Buffer full check (0xDF)
  CMPI R1, 0xDF
  BCS rl_wait
  STR R0, [R1]
  ST  R0, [0xF0]      ; echo
  ADDI R1, 1
  JMP rl_wait
rl_bs:
  CMPI R1, 0x80
  BEQ rl_wait
  ADDI R1, 255        ; R1--
  LDI R0, 8
  ST  R0, [0xF0]
  LDI R0, ' '
  ST  R0, [0xF0]
  LDI R0, 8
  ST  R0, [0xF0]
  JMP rl_wait
rl_enter:
  LDI R0, 0
  STR R0, [R1]        ; null terminate
  LDI R0, 10
  ST  R0, [0xF0]
  RET

skip_spaces:
  LD  R1, [0x44]
ss_lp:
  LDR R0, [R1]
  CMPI R0, ' '
  BNE ss_done
  ADDI R1, 1
  JMP ss_lp
ss_done:
  ST  R1, [0x44]
  RET

skip_word:
  LD  R1, [0x44]
sw_lp:
  LDR R0, [R1]
  CMPI R0, 0
  BEQ sw_done
  CMPI R0, ' '
  BEQ sw_done
  ADDI R1, 1
  JMP sw_lp
sw_done:
  ST  R1, [0x44]
  RET

; Parse unsigned 8-bit number (decimal or 0x hex) at [0x44] -> R0
parse_num:
  JAL skip_spaces
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, '0'
  BNE pn_dec
  ADDI R1, 1
  LDR R2, [R1]
  CMPI R2, 'x'
  BEQ pn_is_hex
  CMPI R2, 'X'
  BEQ pn_is_hex
  JMP pn_dec
pn_is_hex:
  ADDI R1, 1
  ST  R1, [0x44]
  LDI R0, 0
  ST  R0, [0x40]      ; acc = 0
pn_hex_lp:
  LD  R1, [0x44]
  LDR R0, [R1]
  JAL hex_nibble      ; returns 0..15 in R0, or 0xFF if not hex
  CMPI R0, 16
  BCS pn_hex_done
  LD  R2, [0x40]
  SHL R2
  SHL R2
  SHL R2
  SHL R2
  OR  R2, R0
  ST  R2, [0x40]
  LD  R1, [0x44]
  ADDI R1, 1
  ST  R1, [0x44]
  JMP pn_hex_lp
pn_hex_done:
  LD  R0, [0x40]
  RET

pn_dec:
  LDI R0, 0
  ST  R0, [0x40]      ; acc = 0
pn_dec_lp:
  LD  R1, [0x44]
  LDR R0, [R1]
  CMPI R0, '0'
  BCC pn_dec_done
  CMPI R0, ':'
  BCS pn_dec_done
  ; digit = R0 - '0'
  LDI R2, '0'
  SUB R0, R2
  ; acc = acc * 10 + digit = (acc << 3) + (acc << 1) + digit
  LD  R2, [0x40]
  SHL R2              ; 2*acc
  MOV R3, R2
  SHL R3              ; 4*acc
  SHL R3              ; 8*acc
  ADD R2, R3          ; 10*acc
  ADD R2, R0
  ST  R2, [0x40]
  ADDI R1, 1
  ST  R1, [0x44]
  JMP pn_dec_lp
pn_dec_done:
  LD  R0, [0x40]
  RET

; Parse exactly 2 hex digits at [0x44] -> R0
parse_hex_byte:
  LD  R1, [0x44]
  LDR R0, [R1]
  JAL hex_nibble
  CMPI R0, 16
  BCS phb_zero
  SHL R0
  SHL R0
  SHL R0
  SHL R0
  ST  R0, [0x4B]
  LD  R1, [0x44]
  ADDI R1, 1
  ST  R1, [0x44]
  LDR R0, [R1]
  JAL hex_nibble
  CMPI R0, 16
  BCS phb_hi_only
  LD  R2, [0x4B]
  OR  R0, R2
  LD  R1, [0x44]
  ADDI R1, 1
  ST  R1, [0x44]
  RET
phb_hi_only:
  LD  R0, [0x4B]
  RET
phb_zero:
  LDI R0, 0
  RET

; Convert ASCII char in R0 -> 0..15 in R0 (or 0xFF if invalid)
hex_nibble:
  CMPI R0, '0'
  BCC hn_bad
  CMPI R0, ':'
  BCC hn_digit
  CMPI R0, 'A'
  BCC hn_bad
  CMPI R0, 'G'
  BCC hn_upper
  CMPI R0, 'a'
  BCC hn_bad
  CMPI R0, 'g'
  BCC hn_lower
hn_bad:
  LDI R0, 0xFF
  RET
hn_digit:
  LDI R2, '0'
  SUB R0, R2
  RET
hn_upper:
  LDI R2, 55          ; 'A' - 10
  SUB R0, R2
  RET
hn_lower:
  LDI R2, 87          ; 'a' - 10
  SUB R0, R2
  RET

; Print R0 as unsigned decimal (0..255)
print_dec:
  ST  R0, [0x40]      ; rem
  LDI R1, 0
  ST  R1, [0x41]      ; printed_nonzero flag
  ; Hundreds
  LDI R2, 0
pd_100:
  LD  R0, [0x40]
  CMPI R0, 100
  BCC pd_100_out
  LDI R3, 100
  SUB R0, R3
  ST  R0, [0x40]
  ADDI R2, 1
  JMP pd_100
pd_100_out:
  CMPI R2, 0
  BEQ pd_tens_init
  LDI R0, 1
  ST  R0, [0x41]
  MOV R0, R2
  ADDI R0, '0'
  ST  R0, [0xF0]
pd_tens_init:
  LDI R2, 0
pd_10:
  LD  R0, [0x40]
  CMPI R0, 10
  BCC pd_10_out
  LDI R3, 10
  SUB R0, R3
  ST  R0, [0x40]
  ADDI R2, 1
  JMP pd_10
pd_10_out:
  CMPI R2, 0
  BNE pd_10_emit
  LD  R0, [0x41]
  CMPI R0, 0
  BEQ pd_ones
pd_10_emit:
  MOV R0, R2
  ADDI R0, '0'
  ST  R0, [0xF0]
pd_ones:
  LD  R0, [0x40]
  ADDI R0, '0'
  ST  R0, [0xF0]
  RET

; Print R0 as 0xHH
print_hex_pref:
  ST  R0, [0x42]
  LDI R0, '0'
  ST  R0, [0xF0]
  LDI R0, 'x'
  ST  R0, [0xF0]
  LD  R0, [0x42]
  SHR R0
  SHR R0
  SHR R0
  SHR R0
  JAL print_hex_nib
  LD  R0, [0x42]
  LDI R1, 0x0F
  AND R0, R1
  JAL print_hex_nib
  RET

print_hex_nib:
  CMPI R0, 10
  BCC phn_d
  ADDI R0, 55         ; 'A' - 10
  ST  R0, [0xF0]
  RET
phn_d:
  ADDI R0, '0'
  ST  R0, [0xF0]
  RET

; Print null-terminated ROM string at 12-bit address (R2:R3)
print_rom_str:
prs_lp:
  LDROM R0
  CMPI R0, 0
  BEQ prs_done
  ST  R0, [0xF0]
  ADDI R3, 1
  BNE prs_lp
  ADDI R2, 1
  JMP prs_lp
prs_done:
  RET

print_banner:
  LDI R2, 0x02        ; ROM string page at 0x200
  LDI R3, 0x00        ; str_banner
  JMP print_rom_str

print_prompt:
  LDI R2, 0x02
  LDI R3, 0x10        ; str_prompt
  JMP print_rom_str

print_help:
  LDI R2, 0x02
  LDI R3, 0x14        ; str_help
  JMP print_rom_str

.org 0x200
str_banner:
  .asciz "aquarius aq-8r\\n"
.org 0x210
str_prompt:
  .asciz "> "
.org 0x214
str_help:
  .asciz "echo | fib [n] | peek a | poke a v | a op b | run hex|asm\\n"
`,0).words,It=1,Ms=It/6,Ht=It/2,Ut=11,tt=16,$=M*8,Ts=$*4;function D(t,e){return(t+e)/3<Ht?1:0}function O(t,e,s){const n=D(t,t),r=D(e,n),c=D(s,t);return D(r,c)}class bs{biasTheta;wordCount=E;bitWidth=tt;lastFetchAddr=0;lastFetchWord=0;constructor(e){this.biasTheta=new Float32Array(tt*E),this.programFromWords(e??new Uint16Array(E))}programFromWords(e){for(let s=0;s<E;s++){const n=s<e.length?e[s]:0;for(let r=0;r<tt;r++){const c=(n>>r&1)===1;this.biasTheta[r*E+s]=c?Ht:Ms}}}evalProgramJunction(e,s){const n=this.biasTheta[e*E+(s&2047)];return 1/3*It<n?1:0}readWord(e){const s=e&2047;let n=0;for(let r=0;r<tt;r++){const c=this.evalProgramJunction(r,s),R=this.evalProgramJunction(r,s^1),h=s&1;let u=h===0?O(h,c,R):O(h,R,c);for(let o=1;o<Ut;o++){const i=s>>o&1;u=i===0?O(i,u,0):O(i,0,u)}u&&(n|=1<<r)}return this.lastFetchAddr=s,this.lastFetchWord=n,n}readBitFullTree(e,s){const n=s&2047;let r=new Uint8Array(E),c=0;for(let R=0;R<E;R++)r[R]=this.evalProgramJunction(e,R),c++;for(let R=0;R<Ut;R++){const h=n>>R&1,u=r.length>>1,o=new Uint8Array(u);for(let i=0;i<u;i++)o[i]=O(h,r[i*2],r[i*2+1]),c+=4;r=o}return{out:r[0],junctionsEvaluated:c}}}class Ps{rows=M;q=new Uint8Array($);qb=new Uint8Array($);sm=new Uint8Array($);rm=new Uint8Array($);lastAccessAddr=0;lastWasWrite=!1;constructor(){this.reset()}reset(){this.q.fill(0),this.qb.fill(1),this.sm.fill(1),this.rm.fill(1),this.lastAccessAddr=0,this.lastWasWrite=!1}decodeAddress(e){const s=new Uint8Array(8),n=new Uint8Array(8);for(let o=0;o<8;o++)s[o]=e>>o&1,n[o]=D(s[o],s[o]);const r=(o,i)=>{const _=D(o,i);return D(_,_)},c=(o,i,_,l)=>r(r(o,i),r(_,l)),R=new Uint8Array(16);for(let o=0;o<16;o++)R[o]=c(o&8?s[3]:n[3],o&4?s[2]:n[2],o&2?s[1]:n[1],o&1?s[0]:n[0]);const h=new Uint8Array(15);for(let o=0;o<15;o++)h[o]=c(o&8?s[7]:n[7],o&4?s[6]:n[6],o&2?s[5]:n[5],o&1?s[4]:n[4]);const u=new Uint8Array(M);for(let o=0;o<M;o++)u[o]=r(h[o>>4],R[o&15]);return u}writeByte(e,s){const n=e&255;if(n>=M)return;this.lastAccessAddr=n,this.lastWasWrite=!0;const r=this.decodeAddress(n);let c=-1;for(let h=0;h<M;h++)D(D(r[h],1),D(r[h],1))===1&&(c=h);if(c<0)return;const R=c*8;for(let h=0;h<8;h++){const u=s>>h&1,o=R+h;for(let i=0;i<3;i++)this.sm[o]=D(u,1),this.rm[o]=D(this.sm[o],1),this.q[o]=D(this.sm[o],this.qb[o]),this.qb[o]=D(this.rm[o],this.q[o]);this.sm[o]=D(u,0),this.rm[o]=D(this.sm[o],0),this.q[o]=D(this.sm[o],this.qb[o]),this.qb[o]=D(this.rm[o],this.q[o])}}readByte(e){const s=e&255;if(s>=M)return 0;this.lastAccessAddr=s,this.lastWasWrite=!1;const n=s>>4,r=s&15;let c=0;for(let R=0;R<8;R++){let h=this.q[(n*16+r)*8+R];const u=this.q[(n*16+(r^1))*8+R],o=r&1;h=o===0?O(o,h,u):O(o,u,h);for(let i=1;i<4;i++){const _=r>>i&1;h=_===0?O(_,h,0):O(_,0,h)}for(let i=0;i<4;i++){const _=n>>i&1;h=_===0?O(_,h,0):O(_,0,h)}h&&(c|=1<<R)}return c}exportBytes(){const e=new Uint8Array(M);for(let s=0;s<M;s++){let n=0;const r=s*8;for(let c=0;c<8;c++)this.q[r+c]&&(n|=1<<c);e[s]=n}return e}verifyAllRamLatchesA10(){let e=0;for(let s=0;s<$;s++){const n=D(0,0),r=D(this.sm[s],0),c=D(this.sm[s],this.qb[s]),R=D(this.rm[s],this.q[s]);(this.sm[s]!==n||this.rm[s]!==r||this.q[s]!==c||this.qb[s]!==R||this.q[s]===this.qb[s])&&e++}return{latchJunctions:Ts,mismatches:e,passed:e===0}}}const f={CONST0:0,CONST1:1,PHI1:2,PHI2:3,INSTR_BASE:4,MEM_IN_BASE:20,ROM_IN_BASE:28,COUNT:36};class Es{inAList=new Array(f.COUNT).fill(0);inBList=new Array(f.COUNT).fill(0);regionList=new Array(f.COUNT).fill(0);combOrderList=[];latchesList=[];curRegion=1;setRegion(e){this.curRegion=e}nand(e,s,n=!0){const r=this.inAList.length;return this.inAList.push(e),this.inBList.push(s),this.regionList.push(this.curRegion),n&&this.combOrderList.push(r),r}not(e){return this.nand(e,e)}and(e,s){return this.not(this.nand(e,s))}or(e,s){return this.nand(this.not(e),this.not(s))}xorA10(e,s){const n=this.nand(e,s),r=this.nand(e,n),c=this.nand(s,n);return{xor:this.nand(r,c),nandAB:n}}mux2(e,s,n,r){const c=this.nand(n,s),R=this.nand(r,e);return this.nand(c,R)}mux4(e,s,n,r,c,R,h,u){const o=this.mux2(e,s,c,R),i=this.mux2(e,s,h,u);return this.mux2(n,r,o,i)}allocLatch(e){const s=this.curRegion;this.curRegion=0;const n=this.inAList.length,r=this.nand(f.CONST0,f.PHI1,!1),c=this.nand(r,f.PHI1,!1),R=this.nand(r,n+3,!1),h=this.nand(c,R,!1),u=this.nand(R,f.PHI2,!1),o=this.nand(u,f.PHI2,!1),i=this.nand(u,n+7,!1),_=this.nand(o,i,!1);this.curRegion=s;const l={dIn:f.CONST0,sm:r,rm:c,qm:R,qmb:h,ss:u,rs:o,q:i,qb:_,group:e};return this.latchesList.push(l),l}wireLatchD(e,s){e.dIn=s,this.inAList[e.sm]=s}finalize(e){return{totalSignals:this.inAList.length,junctionCount:this.inAList.length-f.COUNT,inA:new Uint16Array(this.inAList),inB:new Uint16Array(this.inBList),combOrder:new Uint16Array(this.combOrderList),latches:this.latchesList,regionOf:new Uint8Array(this.regionList),...e}}}function Os(){const t=new Es,e=[0,1,2,3].map(()=>Array.from({length:8},()=>t.allocLatch("reg"))),s=Array.from({length:12},()=>t.allocLatch("pc")),n=[0,1,2,3].map(()=>Array.from({length:12},()=>t.allocLatch("stack"))),r=t.allocLatch("flag"),c=t.allocLatch("flag"),R=t.allocLatch("flag"),h=e.map(a=>a.map(d=>d.q)),u=s.map(a=>a.q),o=n.map(a=>a.map(d=>d.q)),i=a=>f.INSTR_BASE+a,_=a=>f.MEM_IN_BASE+a,l=a=>f.ROM_IN_BASE+a;t.setRegion(1);const S=i(12),C=i(13),p=i(14),x=i(15),m=t.not(S),J=t.not(C),N=t.not(p),Q=t.not(x),et=i(10),nt=i(11),rt=t.not(et),it=t.not(nt),Bt=i(8),gt=i(9),vt=t.not(Bt),$t=t.not(gt),ot=i(0),at=i(1),ct=i(2),Js=i(3),Rt=t.not(ot),ht=t.not(at),lt=t.not(ct),q=t.not(Js),A=(a,d,P,b)=>t.and(t.and(a,d),t.and(P,b)),dt=A(Q,N,J,m),ys=A(Q,N,J,S),Vt=A(Q,N,C,m),ks=A(Q,N,C,S),Ct=A(Q,p,J,m),Mt=A(Q,p,J,S),zt=A(Q,p,C,m),Tt=A(Q,p,C,S),Gt=A(x,N,J,m),Fs=A(x,N,J,S),bt=A(x,N,C,m),Zt=A(x,N,C,S),Ns=A(x,p,J,m),jt=A(x,p,J,S),Qs=A(x,p,C,m),W=A(x,p,C,S),Pt=t.and(W,A(q,lt,ht,Rt)),pt=t.and(W,A(q,lt,ht,ot)),V=t.and(W,A(q,lt,at,Rt)),z=t.and(W,A(q,lt,at,ot)),Xt=t.and(W,A(q,ct,ht,Rt)),Yt=t.and(W,A(q,ct,ht,ot)),ut=t.and(W,A(q,ct,at,Rt)),H=R.qb,Hs=Bt,Us=gt,qs=vt,Ws=$t,vs=t.and(it,rt),$s=t.mux4(Hs,qs,Us,Ws,r.q,r.qb,c.q,c.qb),Kt=t.and(t.and(Qs,vs),$s);t.setRegion(2);const B=[],_t=[];for(let a=0;a<8;a++)B.push(t.mux4(et,rt,nt,it,h[0][a],h[1][a],h[2][a],h[3][a])),_t.push(t.mux4(Bt,vt,gt,$t,h[0][a],h[1][a],h[2][a],h[3][a]));const ts=t.or(bt,Zt),Vs=t.not(ts),ss=[];for(let a=0;a<8;a++)ss.push(t.mux2(ts,Vs,i(a),_t[a]));const zs=t.and(H,t.or(Gt,bt)),Gs=t.and(H,t.or(Fs,Zt));t.setRegion(3);const es=t.or(zt,Tt),Zs=t.not(es),Et=t.or(t.or(Vt,Tt),Xt),js=t.not(Et),Ot=[],ns=[],rs=[],is=[],os=[];let wt=Et;for(let a=0;a<8;a++){const d=B[a],P=t.mux2(es,Zs,_t[a],i(a)),b=t.not(P),kt=t.mux2(Et,js,P,b),U=t.xorA10(d,kt),fs=t.xorA10(U.xor,wt),Ls=t.nand(U.nandAB,fs.nandAB);Ot.push(fs.xor),os.push(Ls),wt=Ls;const De=t.not(U.nandAB);ns.push(De),rs.push(U.xor),is.push(t.or(d,P))}const Xs=wt,Ys=[B[1],B[2],B[3],B[4],B[5],B[6],B[7],f.CONST0],Ks=[f.CONST0,B[0],B[1],B[2],B[3],B[4],B[5],B[6]],Jt=t.or(t.or(ys,Vt),zt),xt=t.or(t.or(ks,Ct),Mt),mt=t.or(Gt,bt),te=t.not(Ct),se=t.not(Mt),ee=t.not(xt),ne=t.not(dt),re=t.not(pt),as=t.not(V),cs=t.not(z),ie=t.not(mt),oe=t.not(ut),ft=[];for(let a=0;a<8;a++){let d=t.mux2(Ct,te,ns[a],rs[a]);d=t.mux2(Mt,se,d,is[a]),d=t.mux2(xt,ee,Ot[a],d),d=t.mux2(dt,ne,d,i(a)),d=t.mux2(pt,re,d,_t[a]),d=t.mux2(V,as,d,Ys[a]),d=t.mux2(z,cs,d,Ks[a]),d=t.mux2(mt,ie,d,_(a)),d=t.mux2(ut,oe,d,l(a)),ft.push(d)}const Lt=t.or(Tt,Xt),ae=t.not(Lt),y=[];for(let a=0;a<8;a++)y.push(t.mux2(Lt,ae,ft[a],Ot[a]));const ce=t.or(t.or(t.or(y[0],y[1]),t.or(y[2],y[3])),t.or(t.or(y[4],y[5]),t.or(y[6],y[7]))),Re=t.not(ce),Rs=t.and(H,t.or(t.or(t.or(dt,Jt),t.or(xt,Lt)),t.or(t.or(mt,ut),t.or(pt,t.or(V,z))))),he=t.not(Rs);t.wireLatchD(r,t.mux2(Rs,he,r.q,Re));const hs=t.and(H,t.or(t.or(Jt,Lt),t.or(V,z))),le=t.not(hs);let yt=t.mux2(V,as,Xs,B[0]);yt=t.mux2(z,cs,yt,B[7]),t.wireLatchD(c,t.mux2(hs,le,c.q,yt)),t.wireLatchD(R,t.or(R.q,Yt));const de=t.and(H,t.or(t.or(t.or(dt,Jt),t.or(xt,mt)),t.or(t.or(ut,pt),t.or(V,z)))),pe=[t.and(it,rt),t.and(it,et),t.and(nt,rt),t.and(nt,et)];for(let a=0;a<4;a++){const d=t.and(de,pe[a]),P=t.not(d);for(let b=0;b<8;b++)t.wireLatchD(e[a][b],t.mux2(d,P,h[a][b],ft[b]))}t.setRegion(4);const At=[];let ls=f.CONST1;for(let a=0;a<12;a++){const d=t.xorA10(u[a],ls);At.push(d.xor),ls=t.not(d.nandAB)}const ds=[];let ps=f.CONST0;const ue=i(7);for(let a=0;a<12;a++){const d=a<8?i(a):ue,P=t.xorA10(At[a],d),b=t.xorA10(P.xor,ps);ds.push(b.xor),ps=t.nand(P.nandAB,b.nandAB)}const us=t.or(Ns,jt),_e=t.not(us),xe=t.not(Kt),me=t.not(Pt),_s=t.and(H,t.not(Yt)),fe=t.not(_s);for(let a=0;a<12;a++){let d=t.mux2(Kt,xe,At[a],ds[a]);d=t.mux2(us,_e,d,i(a)),d=t.mux2(Pt,me,d,o[0][a]),t.wireLatchD(s[a],t.mux2(_s,fe,u[a],d))}const xs=t.and(H,jt),ms=t.and(H,Pt),Le=t.not(xs),Ae=t.not(ms);for(let a=0;a<4;a++)for(let d=0;d<12;d++){const P=o[a][d],b=a===0?At[d]:o[a-1][d],kt=a<3?o[a+1][d]:f.CONST0;let U=t.mux2(xs,Le,P,b);U=t.mux2(ms,Ae,U,kt),t.wireLatchD(n[a][d],U)}return t.finalize({regQ:h,pcQ:u,stackQ:o,flagZ:r.q,flagC:c.q,flagHalt:R.q,memAddrWires:ss,memDataWires:B,memReadEnWire:zs,memWriteEnWire:Gs,aluOutWires:ft,aluCarryWires:os})}const st=Os();class ws{net;bus;romU11;ramJunctions;signals;pressures;cycles=0;lastFetchedWord=0;constructor(e,s=st){this.net=s,this.bus=Ds(e),this.romU11=new bs(this.bus.rom),this.ramJunctions=new Ps,this.signals=new Uint8Array(s.totalSignals),this.pressures=new Float32Array(s.totalSignals),this.reset()}reset(){this.signals.fill(0),this.pressures.fill(0),this.signals[f.CONST0]=0,this.signals[f.CONST1]=1,this.signals[f.PHI1]=0,this.signals[f.PHI2]=0,this.bus.ram.fill(0),this.ramJunctions.reset(),this.bus.rxQueue.length=0,this.bus.txBuffer.length=0,this.bus.progAddr=0,this.bus.progHi=0,this.cycles=0,this.lastFetchedWord=0;for(let e=0;e<this.net.latches.length;e++){const s=this.net.latches[e];this.signals[s.sm]=1,this.signals[s.rm]=1,this.signals[s.qm]=0,this.signals[s.qmb]=1,this.signals[s.ss]=1,this.signals[s.rs]=1,this.signals[s.q]=0,this.signals[s.qb]=1}this.driveExternalWires(!1),this.evalCombinational(),this.settleLatches(0,0)}readBits(e){let s=0;for(let n=0;n<e.length;n++)this.signals[e[n]]&&(s|=1<<n);return s}writeExternalBits(e,s,n){for(let r=0;r<s;r++)this.signals[e+r]=n>>r&1}fetchWordJunction(e){const s=e&4095;return s<E?this.romU11.readWord(s):s>=Y&&s<Y+Ft?this.bus.progRam[s-Y]:61445}evalOne(e){const s=this.signals[this.net.inA[e]],n=this.signals[this.net.inB[e]],r=(s+n)/3;this.pressures[e]=r,this.signals[e]=r<.5?1:0}evalCombinational(){const e=this.net.combOrder,s=this.net.inA,n=this.net.inB,r=this.signals,c=this.pressures;for(let R=0;R<e.length;R++){const h=e[R],u=(r[s[h]]+r[n[h]])/3;c[h]=u,r[h]=u<.5?1:0}}settleLatches(e,s){this.signals[f.PHI1]=e,this.signals[f.PHI2]=s;const n=this.net.latches;for(let r=0;r<3;r++)for(let c=0;c<n.length;c++){const R=n[c];this.evalOne(R.sm),this.evalOne(R.rm),this.evalOne(R.qm),this.evalOne(R.qmb),this.evalOne(R.ss),this.evalOne(R.rs),this.evalOne(R.q),this.evalOne(R.qb)}}driveExternalWires(e){const s=this.readBits(this.net.pcQ),n=this.fetchWordJunction(s);this.lastFetchedWord=n,this.writeExternalBits(f.INSTR_BASE,16,n);const r=this.readBits(this.net.regQ[2]),c=this.readBits(this.net.regQ[3]),R=this.fetchWordJunction((r&15)<<8|c)&255;this.writeExternalBits(f.ROM_IN_BASE,8,R),this.evalCombinational();const h=this.readBits(this.net.memAddrWires),u=this.signals[this.net.memReadEnWire]===1;let o=0;u&&(h<M?o=this.ramJunctions.readByte(h):o=Is(this.bus,h,e)),this.writeExternalBits(f.MEM_IN_BASE,8,o)}stepCycle(){if(!this.signals[this.net.flagHalt]){if(this.driveExternalWires(!0),this.evalCombinational(),this.signals[this.net.memWriteEnWire]===1){const e=this.readBits(this.net.memAddrWires),s=this.readBits(this.net.memDataWires);e<M?this.ramJunctions.writeByte(e,s):Ss(this.bus,e,s)}this.settleLatches(1,0),this.settleLatches(0,0),this.settleLatches(0,1),this.settleLatches(0,0),this.cycles++}}verifyAllJunctionsA10(){this.driveExternalWires(!1),this.evalCombinational(),this.settleLatches(0,0);let e=0,s=0;for(let r=f.COUNT;r<this.net.totalSignals;r++){const c=this.signals[this.net.inA[r]],R=this.signals[this.net.inB[r]],h=(c+R)/3,u=h<.5?1:0,o=Math.abs(this.pressures[r]-h);o>e&&(e=o),this.signals[r]!==u&&s++}const n=this.ramJunctions.verifyAllRamLatchesA10();return{junctionCount:this.net.junctionCount+n.latchJunctions,maxPressureErr:e,mismatches:s,ramLatchMismatches:n.mismatches,passed:s===0&&n.passed&&e<1e-6}}snapshot(){return{regs:[this.readBits(this.net.regQ[0]),this.readBits(this.net.regQ[1]),this.readBits(this.net.regQ[2]),this.readBits(this.net.regQ[3])],pc:this.readBits(this.net.pcQ),stack:[this.readBits(this.net.stackQ[0]),this.readBits(this.net.stackQ[1]),this.readBits(this.net.stackQ[2]),this.readBits(this.net.stackQ[3])],z:this.signals[this.net.flagZ],c:this.signals[this.net.flagC],halt:this.signals[this.net.flagHalt],ram:this.ramJunctions.exportBytes(),cycles:this.cycles}}}const I=new ws(Cs,st);let G="",qt=!0,St=!0;I.bus.onTxByte=t=>{G+=String.fromCharCode(t)};function Z(){G.length>0&&(self.postMessage({type:"tx",text:G}),G="")}function j(){const t=st.junctionCount,e=new Uint8Array(t),s=new Float32Array(t);for(let c=0;c<t;c++)e[c]=I.signals[f.COUNT+c],s[c]=I.pressures[f.COUNT+c];const n=I.snapshot(),r=new Uint8Array(n.ram);self.postMessage({type:"telemetry",regs:n.regs,pc:n.pc,z:n.z,c:n.c,halt:n.halt,cycles:n.cycles,junctionCount:t,romFetchAddr:I.romU11.lastFetchAddr,fetchedWord:I.lastFetchedWord,ramAccessAddr:I.ramJunctions.lastAccessAddr,ramWasWrite:I.ramJunctions.lastWasWrite,bits:e,pressures:s,ramBytes:r},[e.buffer,s.buffer,r.buffer]),St=!1}for(let t=0;t<600;t++)I.stepCycle();Z(),j();let Wt=0;setInterval(()=>{if(!qt)return;const t=I.bus.rxQueue.length>0||G.length>0,e=t?1200:120;for(let s=0;s<e&&(I.stepCycle(),!I.signals[st.flagHalt]);s++);Z(),St=!0,Wt++,St&&(t||Wt%2===0)&&j()},16),self.onmessage=t=>{const e=t.data;if(e.type==="rx"){for(let s=0;s<e.text.length;s++)I.bus.rxQueue.push(e.text.charCodeAt(s)&255);for(let s=0;s<1600&&(I.stepCycle(),!(I.bus.rxQueue.length===0&&s>400));s++);Z(),j()}else if(e.type==="runAsm")try{const s=e.source.split(";").map(R=>R.trim()).filter(R=>R.length>0).join(`
`),{words:n}=Qt(s,Y),c=`run ${Array.from(n).map(R=>R.toString(16).toUpperCase().padStart(4,"0")).join(" ")}
`;for(let R=0;R<c.length;R++)I.bus.rxQueue.push(c.charCodeAt(R)&255);for(let R=0;R<6e3&&(I.stepCycle(),!(I.bus.rxQueue.length===0&&R>1200));R++);Z(),j()}catch(s){self.postMessage({type:"tx",text:`
asm err: ${s instanceof Error?s.message:String(s)}
> `})}else if(e.type==="reset"){I.reset();for(let s=0;s<600;s++)I.stepCycle();self.postMessage({type:"clear"}),Z(),j()}else e.type==="setRunning"&&(qt=e.running)}})();
