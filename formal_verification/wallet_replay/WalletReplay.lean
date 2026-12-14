import WalletPolicy

/- Separately maintained replay fixture. These are candidate expected statements,
   not an independently approved reviewer specification. -/
open WalletPolicy

example : ∀ (o : Bool) (a : Action), allow false o a = false :=
  noUnauthenticated
example : ∀ (a : Bool) (action : Action), allow a false action = false :=
  noDisallowedOrigin
example : ∀ (a o : Bool), allow a o .exportKey = false :=
  noHttpKeyExport
example : ∀ (a o : Bool), allow a o .exportVault = false :=
  noHttpVaultExport
example : ∀ (a c : Bool), publishMigration a false c = false :=
  noUnverifiedMigration
example : ∀ (a b : Bool), publishMigration a b false = false :=
  noOverwrite
example : ∀ (b c : Bool), publishMigration false b c = false :=
  noUnauthenticatedMigration

#print axioms WalletPolicy.noUnauthenticated
#print axioms WalletPolicy.noDisallowedOrigin
#print axioms WalletPolicy.noHttpKeyExport
#print axioms WalletPolicy.noHttpVaultExport
#print axioms WalletPolicy.noUnverifiedMigration
#print axioms WalletPolicy.noOverwrite
#print axioms WalletPolicy.noUnauthenticatedMigration
