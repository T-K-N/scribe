import { NextResponse } from 'next/server';

export async function POST(request) {
  const { title, content } = await request.json();

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + process.env.GROQ_API_KEY,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 2000,
      messages: [
        {
          role: 'system',
          content: 'You are an expert technical writer. Who is an expert in writing blog and posting in especially in cybersecurity niche.Transform raw study notes into a polished, engaging article. Add a compelling intro, use appriate  headings(It should be slightly bigger compared to the body and also it should be in bold), expand concepts with real worls examples, and end with key takeaways.Make sure this should be professional to publish in blog.'
        },
        {
          role: 'user',
          content: 'Title: ' + title + '\n\nNotes:\n' + content
        }
      ]
    }),
  });

  const data = await response.json();
  const article = data.choices?.[0]?.message?.content || JSON.stringify(data);
  return NextResponse.json({ article });
}
