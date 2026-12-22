# Legacy MetaLeX documentation

The current documentation is at [docs.metalex.tech](https://docs.metalex.tech/).
The legacy Vercel project redirects old links to their closest current references.
It serves only crawler instructions from disk. Other requests return 404.

Run `npm test` to check the redirects. Keep the archived Vocs pages out of the
public output. Vercel project rules run before the repository rules, so check
for project overrides before you change a destination.

## Local archive

Use the provided `Makefile` targets to work with the project without seeing
npm proxy warnings:

```sh
make install   # install dependencies
make dev       # start local dev server
make build     # create production build
make preview   # preview the production build
```

The make targets call `scripts/npm.sh`, which clears proxy-related
environment variables before invoking `npm`. This eliminates warnings such as
`Unknown env config "http-proxy"`. You can also run the wrapper directly, for
example `./scripts/npm.sh test`.

To keep dependencies current, periodically run `./scripts/npm.sh update` (or
`npm update`) and commit the resulting changes rather than using `latest`
versions in `package.json`.
