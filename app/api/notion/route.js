import { Client } from '@notionhq/client';
import { NextResponse } from 'next/server';

const notion = new Client({ auth: process.env.NOTION_TOKEN });

export async function GET() {
  const response = await notion.search({
    filter: { property: 'object', value: 'page' },
    sort: { direction: 'descending', timestamp: 'last_edited_time' },
    page_size: 20,
  });

  const pages = await Promise.all(
    response.results.map(async (page) => {
      const blocks = await notion.blocks.children.list({
        block_id: page.id
      });
      const content = blocks.results
        .filter(b =>
          b.type === 'paragraph' ||
          b.type === 'bulleted_list_item' ||
          b.type === 'numbered_list_item'
        )
        .map(b => b[b.type]?.rich_text
          ?.map(t => t.plain_text).join(''))
        .filter(Boolean)
        .join('\n');
      return {
        id: page.id,
        title: page.properties?.title
          ?.title?.[0]?.plain_text || 'Untitled',
        content,
        lastEdited: page.last_edited_time,
      };
    })
  );

  return NextResponse.json({ pages });
}
