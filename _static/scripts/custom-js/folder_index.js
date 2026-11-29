/** Renders the contents of the current note's folder through CustomJS and Dataview. */
class FolderIndex {
    // Folder names are excluded everywhere; paths are relative to the vault root.
    excludedFolderNames = [];
    excludedFolderPaths = ["@projects/0vibes"];

    render(dv) {
        const folderPath = dv.current()?.file?.folder;
        const currentFolder = folderPath === ""
            ? app.vault.getRoot()
            : app.vault.getAbstractFileByPath(folderPath);

        if (!currentFolder || !Array.isArray(currentFolder.children)) {
            dv.paragraph("Unable to find this page's folder.");
            return;
        }

        const isFolder = (item) => Array.isArray(item.children);
        const isExcluded = (item) => isFolder(item) && (
            this.excludedFolderNames.includes(item.name) ||
            this.excludedFolderPaths.includes(item.path)
        );
        const prefix = folderPath ? `${folderPath}/` : "";

        const renderFolder = (folder, parent) => {
            const items = folder.children
                .filter((item) => !isExcluded(item))
                .sort((a, b) => Number(isFolder(b)) - Number(isFolder(a)) || a.name.localeCompare(b.name));

            if (items.length === 0) return;

            const list = parent.createEl("ul");
            for (const item of items) {
                const entry = list.createEl("li");
                if (isFolder(item)) {
                    entry.createSpan({ text: item.name });
                    renderFolder(item, entry);
                } else {
                    const relativePath = `./${item.path.slice(prefix.length)}`;
                    const link = entry.createEl("a", {
                        text: item.name,
                        cls: "internal-link",
                        href: relativePath,
                    });
                    link.setAttribute("data-href", relativePath);
                }
            }
        };

        renderFolder(currentFolder, dv.container);
    }
}
