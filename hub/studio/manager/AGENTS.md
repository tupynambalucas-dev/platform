# Studio Manager Agent Context

Layer 3 context router for `@tupynambalucas-dev/studio-manager` (`hub/studio/manager`).

- **Worker**: `tupynambalucas-hub-studio-manager` (`https://studio.tupynambalucas.dev`)
- **R2 Bindings**: `STUDIO_ASSETS` (`tupynambalucas-studio-assets`) and `STUDIO_CREATIVE` (`tupynambalucas-studio-creative`)
- **Security**: Never disable `verifyCloudflareAccessJwt` in production or expose `tupynambalucas-studio-creative` on any public domain.
