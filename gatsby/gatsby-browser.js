// Keep font faces registered across hydration and Gatsby route changes.
require('./src/components/styles/fonts.css')

// Gatsby restores scroll before XMasonry has measured the returning list.
exports.shouldUpdateScroll = ({ routerProps: { location }, getSavedScrollPosition }) => {
    if (location.hash) return true
    const [, top] = getSavedScrollPosition(location)
    if (!top) return true

    const grid = document.querySelector('.xmasonry')
    if (!grid) return true

    requestAnimationFrame(() => {
        if (grid.isConnected) window.scrollTo(0, top)
    })
    return false
}
