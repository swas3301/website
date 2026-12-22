// One public-domain painting per project, in order, each in a real antique frame.
//
// slice:  thickness of the frame's sides in its 700px-wide image (top, right, bottom, left)
// scale:  how thick to draw it
// crest:  part of the top that rises above the frame's square body, in image pixels
// letter: index in `plate` of the letter picked out in gold. In order they spell the
//         word the hidden terminal asks for.
const gallery = [
  { file: "mona-lisa", plate: "Mona Lisa, Leonardo da Vinci", letter: 0, focus: "50% 14%",
    frame: { file: "leaves", slice: [191, 101, 116, 105], scale: 0.95, crest: 109 }, museum: "The Met, New York" },
  { file: "magdalene", plate: "Penitent Magdalene, Titian", letter: 10, focus: "50% 6%",
    frame: { file: "cherubs", slice: [110, 131, 118, 116], scale: 0.86 }, museum: "Rijksmuseum, Amsterdam" },
  { file: "circe", plate: "Circe Invidiosa, J. W. Waterhouse", letter: 13, focus: "50% 8%",
    frame: { file: "acanthus", slice: [135, 117, 119, 142], scale: 0.92 }, museum: "The Met, New York" },
  { file: "pearl-earring", plate: "Girl with a Pearl Earring, Vermeer", letter: 7, focus: "50% 22%",
    frame: { file: "shells", slice: [218, 220, 202, 229], scale: 0.54 }, museum: "The Met, New York" },
  { file: "flowers", plate: "Vase of Flowers, Jan Davidsz. de Heem", letter: 3, focus: "50% 10%",
    frame: { file: "buds", slice: [146, 143, 151, 129], scale: 0.82 }, museum: "The Met, New York" },
  { file: "bacchus", plate: "Bacchus, Caravaggio", letter: 11, focus: "50% 6%",
    frame: { file: "berries", slice: [126, 131, 134, 142], scale: 0.82 }, museum: "The Met, New York" },
];

export default gallery;
