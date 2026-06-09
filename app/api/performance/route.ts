import { Client } from '@notionhq/client';
import { NextResponse } from 'next/server';

const notion = new Client({ auth: process.env.NOTION_TOKEN });

export async function GET() {
  const response = await notion.databases.query({
    database_id: process.env.NOTION_PERFORMANCE_DB!,
  });

  const performance = response.results.map((page: any) => ({
    id: page.id,
    title: page.properties['이름']?.title[0]?.plain_text ?? '',
    target: page.properties['목표']?.number ?? 0,
    achieved: page.properties['달성']?.number ?? 0,
    rate: Math.round(
      ((page.properties['달성']?.number ?? 0) /
      (page.properties['목표']?.number ?? 1)) * 100
    ),
  }));

  return NextResponse.json(performance);
}