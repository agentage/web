# Run it locally

Details for the [README](../README.md): how to create the project, why `up` or `build` stops, and
how to check health and logs. What the calls answer: [parts.md](parts.md).

## Create

The id has lowercase letters, digits and `-`. It starts with a letter. It is not a part name.

## When up or build stops

Commit before `up`. `up` needs one git commit, or `COMMIT_SHA` set. Without one it fails with
`git rev-parse failed`.

`build` needs a clean git tree. Outside a repo it stops with "is not a git checkout". With
uncommitted changes it stops with "has uncommitted changes: commit first".

`up` needs ports 4280 (gateway) and 4281 (dev token issuer) free. When another working copy holds
them, `up` refuses and names its compose project. To free them, run `npx agentage extension down`
in that folder, or find the holder with `docker ps`.

## Health and logs

- The gateway answers 404 on `/health`. Each part serves its own `/health` on container port 3000.
  `up` does not publish that port. `up` has already checked each one when it prints `ready`.
- `docker ps` lists the gateway, the issuer and one container each for the parts that run as a
  service.

- The gateway and the store do not answer on port 3000, so name a part.

The gateway logs nothing.
