/**
 * LLM Service - Generates hints (NOT solutions) for SQL assignments
 * Supports OpenAI and Gemini
 */

async function getHint({ question, sampleTables, userQuery, errorMessage }) {
  const provider = process.env.LLM_PROVIDER || 'openai';

  const tableDescriptions = sampleTables
    .map(t => {
      const cols = t.columns.map(c => `${c.columnName} (${c.dataType})`).join(', ');
      return `Table "${t.tableName}": columns = [${cols}]`;
    })
    .join('\n');

  const systemPrompt = `You are a helpful SQL tutor. Your ONLY job is to give hints, NOT to write or reveal the answer or the complete SQL query.

Rules:
- Never write the full SQL solution
- Never reveal the expected answer
- Guide the student with conceptual hints only
- Point out what SQL concept or clause they might be missing or using incorrectly
- Keep hints concise (2-4 sentences max)
- Be encouraging and educational`;

  const userMessage = `Assignment Question: ${question}

Available Tables:
${tableDescriptions}

Student's Current Query:
${userQuery || '(no query written yet)'}

${errorMessage ? `Error they received: ${errorMessage}` : ''}

Give a helpful hint to guide them toward the solution WITHOUT revealing the answer.`;

  if (provider === 'gemini') {
    return await callGemini(systemPrompt, userMessage);
  } else {
    return await callOpenAI(systemPrompt, userMessage);
  }
}

async function callOpenAI(systemPrompt, userMessage) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      max_tokens: 300,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'OpenAI API error');
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

async function callGemini(systemPrompt, userMessage) {
  const apiKey = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: `${systemPrompt}\n\n${userMessage}` }]
      }],
      generationConfig: { maxOutputTokens: 300, temperature: 0.7 }
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Gemini API error');
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

module.exports = { getHint };
