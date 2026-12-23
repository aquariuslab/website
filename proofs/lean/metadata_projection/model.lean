import cavity_core

namespace aquarius.publication_metadata

open leanonme.cavity_core

inductive metadata_slot where
  | title
  | og_title
  | twitter_title
  | og_site_name
  deriving DecidableEq

structure document where
  body : String
  other_bytes : Nat → String
  other_labels : Nat → String
  count : metadata_slot → Nat
  label : metadata_slot → String
  value : metadata_slot → String

structure registered_metadata where
  title : String
  site_name : String

structure sealed_projection where
  page : document
  stage_title : String

def ready_to_project (source : document) : Prop :=
  source.count .title = 1 ∧
  source.count .og_title = 1 ∧
  source.count .twitter_title = 1 ∧
  source.count .og_site_name ≤ 1

instance (source : document) : Decidable (ready_to_project source) := by
  unfold ready_to_project
  infer_instance

def projected_page (source : document) (registered : registered_metadata) : document :=
  { source with
    count := fun _ => 1
    label := fun slot =>
      if slot = .og_site_name ∧ source.count slot = 0
      then "og:site_name"
      else source.label slot
    value := fun slot =>
      if slot = .og_site_name then registered.site_name else registered.title }

def project_before_seal (source : document) (registered : registered_metadata) :
    Option sealed_projection :=
  if ready_to_project source
  then some ⟨projected_page source registered, registered.title⟩
  else none

theorem accepts_exact_counts (source : document) (registered : registered_metadata) :
    (project_before_seal source registered).isSome = true ↔ ready_to_project source := by
  by_cases h : ready_to_project source <;> simp [project_before_seal, h]

theorem rejects_missing_or_duplicate_title
    (source : document) (registered : registered_metadata) (slot : metadata_slot)
    (h_title : slot ≠ .og_site_name) (h_count : source.count slot ≠ 1) :
    project_before_seal source registered = none := by
  have h : ¬ ready_to_project source := by
    intro ready
    cases slot with
    | title => exact h_count ready.1
    | og_title => exact h_count ready.2.1
    | twitter_title => exact h_count ready.2.2.1
    | og_site_name => exact h_title rfl
  simp [project_before_seal, h]

theorem rejects_duplicate_site_name (source : document) (registered : registered_metadata)
    (h_count : 1 < source.count .og_site_name) :
    project_before_seal source registered = none := by
  have h : ¬ ready_to_project source := fun ready => Nat.not_lt_of_ge ready.2.2.2 h_count
  simp [project_before_seal, h]

theorem accepted_projection (source : document) (registered : registered_metadata)
    (result : sealed_projection) (h : project_before_seal source registered = some result) :
    result = ⟨projected_page source registered, registered.title⟩ := by
  by_cases ready : ready_to_project source
  · simpa [project_before_seal, ready] using h.symm
  · simp [project_before_seal, ready] at h

theorem exact_title_projection (source : document) (registered : registered_metadata)
    (result : sealed_projection) (h : project_before_seal source registered = some result) :
    result.page.value .title = registered.title ∧
    result.page.value .og_title = registered.title ∧
    result.page.value .twitter_title = registered.title ∧
    result.stage_title = registered.title := by
  rw [accepted_projection source registered result h]
  simp [projected_page]

theorem site_name_inserted_when_absent (source : document) (registered : registered_metadata)
    (result : sealed_projection) (h : project_before_seal source registered = some result)
    (absent : source.count .og_site_name = 0) :
    result.page.count .og_site_name = 1 ∧
    result.page.label .og_site_name = "og:site_name" ∧
    result.page.value .og_site_name = registered.site_name := by
  rw [accepted_projection source registered result h]
  simp [projected_page, absent]

theorem site_name_replaced_when_present (source : document) (registered : registered_metadata)
    (result : sealed_projection) (h : project_before_seal source registered = some result)
    (present : source.count .og_site_name = 1) :
    result.page.count .og_site_name = 1 ∧
    result.page.label .og_site_name = source.label .og_site_name ∧
    result.page.value .og_site_name = registered.site_name := by
  rw [accepted_projection source registered result h]
  simp [projected_page, present]

theorem unaffected_bytes_and_labels (source : document) (registered : registered_metadata)
    (result : sealed_projection) (h : project_before_seal source registered = some result) :
    result.page.body = source.body ∧
    result.page.other_bytes = source.other_bytes ∧
    result.page.other_labels = source.other_labels ∧
    (∀ slot : metadata_slot, slot ≠ .og_site_name →
      result.page.label slot = source.label slot) := by
  rw [accepted_projection source registered result h]
  refine ⟨rfl, rfl, rfl, ?_⟩
  intro slot h_slot
  simp [projected_page, h_slot]

/-- a read observes the actual shared cavity and commits no changes to it. -/
def metadata_observation : cavity_transition where
  fwd := id
  rev := id
  h_left_inv := fun _ => rfl
  h_right_inv := fun _ => rfl
  h_preserves_confinement := fun _ same => same

def observe (state : unified_cavity) (source : document) (registered : registered_metadata) :
    unified_cavity × Option sealed_projection :=
  (metadata_observation.fwd state, project_before_seal source registered)

theorem observation_preserves_state (state : unified_cavity) (source : document)
    (registered : registered_metadata) : (observe state source registered).1 = state := rfl

theorem observation_preserves_confinement (state : unified_cavity)
    (source : document) (registered : registered_metadata) (h : cavity_confined state) :
    cavity_confined (observe state source registered).1 := by
  rw [observation_preserves_state]
  exact h

#print axioms accepts_exact_counts
#print axioms rejects_missing_or_duplicate_title
#print axioms rejects_duplicate_site_name
#print axioms exact_title_projection
#print axioms site_name_inserted_when_absent
#print axioms site_name_replaced_when_present
#print axioms unaffected_bytes_and_labels
#print axioms metadata_observation
#print axioms observation_preserves_state
#print axioms observation_preserves_confinement

end aquarius.publication_metadata
