import { Client } from '@notionhq/client';
import { NextResponse } from 'next/server';

const notion = new Client({ auth: process.env.NOTION_TOKEN });

export async function GET() {
  const response = await notion.databases.query({
    database_id: process.env.NOTION_SCHEDULE_DB!,
  });

  const schedules = response.results.map((page: any) => ({
    id: page.id,
    title: page.properties['이름']?.title[0]?.plain_text ?? '',
    date: page.properties['날짜']?.date?.start ?? '',
    assignee: page.properties['담당자']?.rich_text[0]?.plain_text ?? '',
    status: page.properties['상태']?.select?.name ?? '',
  }));

  return NextResponse.json(schedules);
}