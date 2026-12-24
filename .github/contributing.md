# Contributing

## Releasing and publishing

Merging to `main` runs [`release`](workflows/release.yml). semantic-release
decides the version from the commit types, writes the changelog, tags, and makes
the GitHub release with the `.vsix` attached. It publishes to no registry.

When it makes a tag, `release` starts
[`publish-vscode`](workflows/publish-vscode.yml) for that tag. That run builds
one `.vsix` from the tag and waits for a reviewer of the `publish-vscode`
environment. Approving it publishes to the VS Code Marketplace and to Open VSX.
A run that is not approved within 30 days fails.

To publish a tag again, or one whose run did not finish:

```sh
gh workflow run publish-vscode.yml -f tag=v1.2.3
```

A registry that already holds the version is passed over.

The publisher `unional` is part of the extension's permanent id,
`unional.mac-shortcut-mapper`, so do not change it.

Do these once, in order, before the first publish. Create the environment before
anything starts the workflow: GitHub creates a missing environment with no
protection.

### Once, on GitHub

Create the environment `publish-vscode` in the repository's settings. Allow only
`main` to deploy to it, and add required reviewers ([Open VSX recommends an
environment and reviewers][ovsx-blog]).

### Once, on the VS Code Marketplace

[Publishing extensions][vsce-docs]:

1. At <https://marketplace.visualstudio.com/manage>, open the publisher
   `unional`.
2. Choose **Trusted Publishing**, then **Create**.
3. Enter repository owner `cyberuni`, repository `vscode-mac-shortcut-mapper`,
   workflow `publish-vscode.yml`, and environment `publish-vscode`.

### Once, on Open VSX

[Trusted Publishing][ovsx-trusted]:

1. Sign in to <https://open-vsx.org> as an owner of the namespace `unional`.
2. Under **Settings**, then **Trusted Publishers**, pick the namespace and the
   extension `mac-shortcut-mapper`, and enter owner `cyberuni`, repository
   `vscode-mac-shortcut-mapper`, workflow `publish-vscode.yml`, and environment
   `publish-vscode`.

### After both registries have published

Delete what only the old publishing used:

- the `OVSX_TOKEN` and `VSCE_PAT` secrets, once no other repository uses them,
  and the tokens behind them;
- the `AZURE_CLIENT_ID` and `AZURE_TENANT_ID` variables;
- the federated credential for this repository on the Azure identity, and that
  identity's membership of the Marketplace publisher, once no other repository
  uses it.

`CI_GITHUB_TOKEN` stays: semantic-release uses it.

[vsce-docs]: https://code.visualstudio.com/api/working-with-extensions/publishing-extension
[ovsx-blog]: https://blogs.eclipse.org/post/tamas-cservenak/trusted-publishing-open-vsx
[ovsx-trusted]: https://github.com/eclipse-openvsx/openvsx/wiki/Trusted-Publishing
