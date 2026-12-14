import WalletPolicy

/- Explicit reviewed-statement candidates, separate from the proof implementation.
   Type compatibility is checked here; independent reviewer approval is pending. -/
open WalletPolicy

example (o : Bool) (a : Action) : allow false o a = false :=
  noUnauthenticated o a
example (a : Bool) (action : Action) : allow a false action = false :=
  noDisallowedOrigin a action
example (a o : Bool) : allow a o .exportKey = false :=
  noHttpKeyExport a o
example (a o : Bool) : allow a o .exportVault = false :=
  noHttpVaultExport a o
example (a c : Bool) : publishMigration a false c = false :=
  noUnverifiedMigration a c
example (a b : Bool) : publishMigration a b false = false :=
  noOverwrite a b
example (b c : Bool) : publishMigration false b c = false :=
  noUnauthenticatedMigration b c

#print axioms WalletPolicy.noUnauthenticated
#print axioms WalletPolicy.noDisallowedOrigin
#print axioms WalletPolicy.noHttpKeyExport
#print axioms WalletPolicy.noHttpVaultExport
#print axioms WalletPolicy.noUnverifiedMigration
#print axioms WalletPolicy.noOverwrite
#print axioms WalletPolicy.noUnauthenticatedMigration
