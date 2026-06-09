import { Client } from '@notionhq/client';
import { NextResponse } from 'next/server';

const notion = new Client({ auth: process.env.NOTION_TOKEN });

export async function GET() {
  const response = await notion.databases.query({
    database_id: process.env.NOTION_MEMBERS_DB!,
  });

  const members = response.results.map((page: any) => ({
    id: page.id,
    name: page.properties['이름']?.title[0]?.plain_text ?? '',
    department: page.properties['부서']?.select?.name ?? '',
    email: page.properties['이메일']?.email ?? '',
  }));

  return NextResponse.json(members);
}