import AttestationProofs

/- Candidate expected statements, pending independent reviewer approval.
   This module checks applications against explicit types, not implementation refinement. -/
example (c : CredentialState) (caller : Pubkey) (signers : List Pubkey)
    (h : ChangeAuthorizedSignersAccess.changeAuthorizedSigners c caller signers ≠ none) :
    caller = c.authority :=
  ChangeAuthorizedSignersAccess.change_authorized_signers_access c caller signers h

example (s : SchemaState) (caller : Pubkey) (paused : Bool)
    (h : ChangeSchemaStatusAccess.changeSchemaStatus s caller paused ≠ none) :
    caller = s.authority :=
  ChangeSchemaStatusAccess.change_schema_status_access s caller paused h

example (c : CredentialState) (caller : Pubkey)
    (h : CreateAttestationAccess.createAttestation c caller ≠ none) :
    caller ∈ c.authorizedSigners :=
  CreateAttestationAccess.create_attestation_access c caller h

example (s t : AttestationState) (caller : Pubkey)
    (h : CloseAttestationStateMachine.closeAttestation s caller = some t) :
    t.lifecycle = AttestationLifecycle.closed :=
  CloseAttestationStateMachine.close_attestation_closes s t caller h

example (s : AttestationState) (caller : Pubkey)
    (h : s.lifecycle = AttestationLifecycle.closed) :
    CloseAttestationStateMachine.closeAttestation s caller = none :=
  CloseAttestationStateMachine.closed_is_terminal s caller h

#print axioms ChangeAuthorizedSignersAccess.change_authorized_signers_access
#print axioms ChangeSchemaStatusAccess.change_schema_status_access
#print axioms CreateAttestationAccess.create_attestation_access
#print axioms CloseAttestationStateMachine.close_attestation_closes
#print axioms CloseAttestationStateMachine.closed_is_terminal
