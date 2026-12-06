// Excalidraw trims fonts to the letters used only when it saves a drawing as SVG, which the room never does: left out
// (1.8 MB), so an SVG copy names the room's own fonts instead
export const Commands = { Subset: 'SUBSET' }
export const WorkerUrl = undefined
const no = () => { throw new Error('fonts are not trimmed in the room') }
export const subsetToBase64 = no, subsetToBinary = no, toBase64 = no
