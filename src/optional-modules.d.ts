// @sitoanorma/embed è una peerDependency facoltativa: serve solo a chi usa <Embed>. Questa dichiarazione permette il
// typecheck anche quando il modulo non è installato (l'import è dinamico e senza valori usati).
declare module '@sitoanorma/embed';
