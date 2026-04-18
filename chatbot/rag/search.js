// const { getEmbedding } = require("./embed");
// const data = require("./data.json");

// // cosine similarity
// function cosineSimilarity(a, b) {
//   const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
//   const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
//   const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
//   return dot / (magA * magB);
// }

// async function findRelevant(query) {
//   const queryEmbedding = await getEmbedding(query);

//   const scored = [];

//   for (const item of data) {
//     const emb = await getEmbedding(item.text); // (inefficient but fine for now)
//     const score = cosineSimilarity(queryEmbedding, emb);
//     scored.push({ ...item, score });
//   }

//   scored.sort((a, b) => b.score - a.score);

//   return scored.slice(0, 3);
// }

// module.exports = { findRelevant };
const data = require("./data.json");

function findRelevant(query) {
  const q = query.toLowerCase();

  const scored = data.map(item => {
    let score = 0;

    const text = item.text.toLowerCase();

    const words = q.split(" ");

    words.forEach(word => {
      if (text.includes(word)) score++;
    });

    return { ...item, score };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, 3);
}

module.exports = { findRelevant };