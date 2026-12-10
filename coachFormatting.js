function parseCoachAnswer(answer) {
  return answer.replace(/\r\n?/g, '\n').split('\n').flatMap(line => {
    const text = line.trim();
    if (!text) return [];
    const heading = text.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (heading) return [{ type: 'heading', text: heading[1] }];
    const bullet = text.match(/^(?:[-*+•]|(\d+)[.)])\s+(.+)$/);
    if (bullet) return [{ type: 'bullet', marker: bullet[1] ? bullet[1] + '.' : '•', text: bullet[2] }];
    return [{ type: 'paragraph', text }];
  });
}

function coachTextRuns(text) {
  return text.split(/(\*\*[^*]+\*\*|__[^_]+__)/g).filter(Boolean).map(part => {
    const bold = part.startsWith('**') && part.endsWith('**') || part.startsWith('__') && part.endsWith('__');
    return { bold, text: bold ? part.slice(2, -2) : part };
  });
}

module.exports = { parseCoachAnswer, coachTextRuns };
