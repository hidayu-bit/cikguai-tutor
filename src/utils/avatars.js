export const getStudentAnimalAvatar = (emailStr) => {
    const animals = [
        { emoji: '🦊', bg: '#ccfbf1', border: '#5eead4' }, // Fox on teal
        { emoji: '🐼', bg: '#fce7f3', border: '#f9a8d4' }, // Panda on pink
        { emoji: '🐻', bg: '#fbcfe8', border: '#f472b6' }, // Bear on rose
        { emoji: '🦉', bg: '#dbeafe', border: '#93c5fd' }, // Owl on blue
        { emoji: '🐵', bg: '#fef3c7', border: '#fcd34d' }, // Monkey on yellow
        { emoji: '🦌', bg: '#dcfce7', border: '#86efac' }, // Deer on lime
        { emoji: '🐥', bg: '#cffafe', border: '#67e8f9' }, // Duck on cyan
        { emoji: '🐝', bg: '#ecfccb', border: '#bef264' }, // Bee on green
        { emoji: '🐿️', bg: '#f3e8ff', border: '#d8b4fe' }, // Squirrel on purple
    ];
    const clean = (emailStr || 'student').toLowerCase().trim();
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
        hash = clean.charCodeAt(i) + ((hash << 5) - hash);
    }
    return animals[Math.abs(hash) % animals.length];
};