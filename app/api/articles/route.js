import { Client } from "@notionhq/client";
import { NextResponse } from "next/server";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

const DB_MAP = {
  ko: process.env.NOTION_DB_KO,
  en: process.env.NOTION_DB_EN,
  ja: process.env.NOTION_DB_JP,
  zh: process.env.NOTION_DB_CN,
  tw: process.env.NOTION_DB_TW,
  th: process.env.NOTION_DB_TH,
};

// Property name mapping per language
const PROP_MAP = {
  ko: { title: "제목", category: "카테고리", keywords: "키워드", summary: "요약", date: "발행일" },
  en: { title: "Title", category: "Category", keywords: "Keywords", summary: "Summary", date: "Published" },
  ja: { title: "タイトル", category: "カテゴリー", keywords: "キーワード", summary: "要約", date: "公開日" },
  zh: { title: "标题", category: "分类", keywords: "关键词", summary: "摘要", date: "发布日期" },
  tw: { title: "標題", category: "分類", keywords: "關鍵字", summary: "摘要", date: "發布日期" },
  th: { title: "หัวข้อ", category: "หมวดหมู่", keywords: "คำสำคัญ", summary: "สรุป", date: "วันที่เผยแพร่" },
};

function extractText(prop) {
  if (!prop) return "";
  if (prop.type === "title") return prop.title?.map(t => t.plain_text).join("") || "";
  if (prop.type === "rich_text") return prop.rich_text?.map(t => t.plain_text).join("") || "";
  if (prop.type === "select") return prop.select?.name || "";
  if (prop.type === "multi_select") return prop.multi_select?.map(s => s.name) || [];
  if (prop.type === "date") return prop.date?.start || "";
  return "";
}

async function getBlocks(pageId) {
  const blocks = [];
  let cursor;
  do {
    const res = await notion.blocks.children.list({ block_id: pageId, start_cursor: cursor, page_size: 100 });
    blocks.push(...res.results);
    cursor = res.has_more ? res.next_cursor : null;
  } while (cursor);
  return blocks;
}

function blocksToContent(blocks) {
  return blocks.map(b => {
    const type = b.type;
    if (type === "paragraph") return b.paragraph.rich_text.map(t => t.plain_text).join("");
    if (type === "heading_1") return "# " + b.heading_1.rich_text.map(t => t.plain_text).join("");
    if (type === "heading_2") return "## " + b.heading_2.rich_text.map(t => t.plain_text).join("");
    if (type === "heading_3") return "### " + b.heading_3.rich_text.map(t => t.plain_text).join("");
    if (type === "bulleted_list_item") return "• " + b.bulleted_list_item.rich_text.map(t => t.plain_text).join("");
    if (type === "numbered_list_item") return b.numbered_list_item.rich_text.map(t => t.plain_text).join("");
    if (type === "divider") return "---";
    if (type === "table") return "[TABLE]";
    return "";
  }).filter(Boolean).join("\n\n");
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "ko";
  const articleId = searchParams.get("id");

  const dbId = DB_MAP[lang];
  const props = PROP_MAP[lang];

  if (!dbId || !props) {
    return NextResponse.json({ error: "Invalid language" }, { status: 400 });
  }

  try {
    // Single article with full content
    if (articleId) {
      const page = await notion.pages.retrieve({ page_id: articleId });
      const blocks = await getBlocks(articleId);
      const content = blocksToContent(blocks);
      const p = page.properties;

      return NextResponse.json({
        id: page.id,
        title: extractText(p[props.title]),
        category: extractText(p[props.category]),
        keywords: extractText(p[props.keywords]),
        summary: extractText(p[props.summary]),
        date: extractText(p[props.date]),
        content,
      });
    }

    // Article list
    const res = await notion.databases.query({
      database_id: dbId,
      sorts: [{ property: props.date, direction: "descending" }],
      page_size: 50,
    });

    const articles = res.results.map(page => {
      const p = page.properties;
      return {
        id: page.id,
        title: extractText(p[props.title]),
        category: extractText(p[props.category]),
        keywords: extractText(p[props.keywords]),
        summary: extractText(p[props.summary]),
        date: extractText(p[props.date]),
      };
    });

    return NextResponse.json(articles);
  } catch (err) {
    console.error("Notion API Error:", err);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
