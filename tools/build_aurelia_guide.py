from __future__ import annotations

from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(r"D:\AI\codex site\Kuch CODES")
OUT_DOCX = ROOT / "output" / "docs" / "Aurelia_Interiors_Instrukcja_A-Z.docx"

SCREENSHOTS = {
    "sql": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-195143d6-7636-4fb5-8560-8e7ecaa848ea.png"),
    "dns": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-3b4ae958-6c28-44ba-b958-ce9290aed3ba.png"),
    "resend": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-2bde698d-8731-4913-8e66-8625e3330605.png"),
    "env": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-0517f7b4-d918-4254-8560-6b6458362bcd.png"),
    "deployments": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-4d34fb03-135d-4185-bbc5-82df0279f418.png"),
}

INK = "25221E"
IVORY = "F5F1EA"
PAPER = "FBFAF7"
BRASS = "B78D55"
TAUPE = "7A7168"
SAGE = "52685A"
PALE_SAGE = "E8EFEA"
PALE_GOLD = "F3EBDD"
PALE_RED = "F6E7E3"
RED = "9C3F32"
WHITE = "FFFFFF"
LIGHT_BORDER = "D9D1C8"


def set_cell_shading(cell, fill: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=100, start=140, bottom=100, end=140):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_cell_width(cell, width_dxa: int):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.find(qn("w:tcW"))
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(width_dxa))
    tc_w.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths_dxa: list[int], indent_dxa: int = 120):
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    tbl_pr = table._tbl.tblPr

    tbl_layout = tbl_pr.find(qn("w:tblLayout"))
    if tbl_layout is None:
        tbl_layout = OxmlElement("w:tblLayout")
        tbl_pr.append(tbl_layout)
    tbl_layout.set(qn("w:type"), "fixed")

    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(sum(widths_dxa)))
    tbl_w.set(qn("w:type"), "dxa")

    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(indent_dxa))
    tbl_ind.set(qn("w:type"), "dxa")

    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths_dxa:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)

    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            set_cell_width(cell, widths_dxa[min(idx, len(widths_dxa) - 1)])
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def set_table_borders(table, color=LIGHT_BORDER, size="6"):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.find(qn("w:tblBorders"))
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = borders.find(qn(f"w:{edge}"))
        if tag is None:
            tag = OxmlElement(f"w:{edge}")
            borders.append(tag)
        tag.set(qn("w:val"), "single")
        tag.set(qn("w:sz"), size)
        tag.set(qn("w:space"), "0")
        tag.set(qn("w:color"), color)


def set_run_font(run, name="Calibri", size=None, color=INK, bold=None, italic=None):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def add_field(paragraph, instruction: str):
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = instruction
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run = paragraph.add_run()._r
    run.extend([begin, instr, separate, text, end])


def configure_document(doc: Document):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(0.78)
    section.bottom_margin = Inches(0.72)
    section.left_margin = Inches(0.88)
    section.right_margin = Inches(0.88)
    section.header_distance = Inches(0.36)
    section.footer_distance = Inches(0.36)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor.from_string(INK)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.18

    for style_name, size, before, after, color in (
        ("Heading 1", 20, 18, 10, INK),
        ("Heading 2", 14, 14, 7, BRASS),
        ("Heading 3", 11.5, 10, 5, SAGE),
    ):
        style = styles[style_name]
        style.font.name = "Georgia"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Georgia")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Georgia")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for list_name in ("List Bullet", "List Number"):
        style = styles[list_name]
        style.font.name = "Calibri"
        style.font.size = Pt(10.5)
        style.paragraph_format.left_indent = Inches(0.38)
        style.paragraph_format.first_line_indent = Inches(-0.19)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = 1.18

    header = section.header
    hp = header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    hp.paragraph_format.space_after = Pt(0)
    hr = hp.add_run("AURELIA INTERIORS STUDIO  /  TECHNICAL MANUAL")
    set_run_font(hr, size=8, color=TAUPE, bold=True)

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    fr = fp.add_run("Aurelia Interiors  |  ")
    set_run_font(fr, size=8, color=TAUPE)
    add_field(fp, "PAGE")


def add_kicker(doc, text: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(5)
    r = p.add_run(text.upper())
    set_run_font(r, size=8.5, color=BRASS, bold=True)
    return p


def add_title(doc, text: str, size=28, after=8):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    set_run_font(r, name="Georgia", size=size, color=INK, bold=True)
    return p


def add_subtitle(doc, text: str, size=12, color=TAUPE, after=16):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    r = p.add_run(text)
    set_run_font(r, size=size, color=color)
    return p


def add_body(doc, text: str, bold_prefix: str | None = None):
    p = doc.add_paragraph()
    if bold_prefix and text.startswith(bold_prefix):
        r = p.add_run(bold_prefix)
        set_run_font(r, bold=True)
        r2 = p.add_run(text[len(bold_prefix):])
        set_run_font(r2)
    else:
        r = p.add_run(text)
        set_run_font(r)
    return p


def add_bullets(doc, items: list[str]):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        r = p.add_run(item)
        set_run_font(r)


def add_numbers(doc, items: list[str]):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        r = p.add_run(item)
        set_run_font(r)


def add_code(doc, text: str):
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [9360], 120)
    set_table_borders(table, color=INK, size="4")
    cell = table.cell(0, 0)
    set_cell_shading(cell, INK)
    set_cell_margins(cell, top=140, bottom=140, start=170, end=170)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    for idx, line in enumerate(text.strip().splitlines()):
        if idx:
            p.add_run().add_break()
        r = p.add_run(line)
        set_run_font(r, name="Consolas", size=8.6, color=WHITE)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)


def add_callout(doc, title: str, body: str, kind="note"):
    palette = {
        "note": (PALE_GOLD, BRASS),
        "ok": (PALE_SAGE, SAGE),
        "warn": (PALE_RED, RED),
    }
    fill, accent = palette[kind]
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [9360], 120)
    set_table_borders(table, color=accent, size="8")
    cell = table.cell(0, 0)
    set_cell_shading(cell, fill)
    set_cell_margins(cell, top=150, bottom=150, start=180, end=180)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(title.upper())
    set_run_font(r, size=8.5, color=accent, bold=True)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(0)
    r2 = p2.add_run(body)
    set_run_font(r2, size=10, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)


def add_service_table(doc):
    rows = [
        ("VS Code", "Редактирование проекта, терминал, Git-команды"),
        ("GitHub", "Хранение кода и источник новых deployment для Vercel"),
        ("Vercel", "Хостинг Next.js, переменные Production, DNS и deployment"),
        ("Supabase", "PostgreSQL, Auth, Storage, таблицы и RLS"),
        ("Resend", "Исходящие письма, входящие письма и webhook"),
        ("nazwa.pl", "Регистратор домена; nameserver делегирован Vercel"),
    ]
    table = doc.add_table(rows=1, cols=2)
    set_table_geometry(table, [2600, 6760], 120)
    set_table_borders(table)
    for i, label in enumerate(("Сервис", "Роль в проекте")):
        cell = table.rows[0].cells[i]
        set_cell_shading(cell, INK)
        r = cell.paragraphs[0].add_run(label)
        set_run_font(r, size=9.5, color=WHITE, bold=True)
    for service, role in rows:
        cells = table.add_row().cells
        set_cell_width(cells[0], 2600)
        set_cell_width(cells[1], 6760)
        for cell in cells:
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        if len(table.rows) % 2 == 0:
            set_cell_shading(cells[0], IVORY)
            set_cell_shading(cells[1], IVORY)
        r1 = cells[0].paragraphs[0].add_run(service)
        set_run_font(r1, bold=True, color=SAGE)
        r2 = cells[1].paragraphs[0].add_run(role)
        set_run_font(r2)
    doc.add_paragraph()


def add_flow(doc):
    labels = ["Клиент", "Vercel / Next.js", "Supabase", "Resend", "Админ"]
    table = doc.add_table(rows=1, cols=5)
    widths = [1700, 2260, 1700, 1700, 2000]
    set_table_geometry(table, widths, 120)
    set_table_borders(table, color=WHITE, size="8")
    for idx, (cell, label) in enumerate(zip(table.rows[0].cells, labels)):
        set_cell_shading(cell, INK if idx in (1, 2, 3) else SAGE)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(label)
        set_run_font(r, size=9, color=WHITE, bold=True)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(10)
    r = p.add_run("форма -> API -> PostgreSQL -> e-mail -> webhook -> чат администратора")
    set_run_font(r, size=9, color=TAUPE, italic=True)


def add_screenshot(doc, key: str, caption: str, width=6.35):
    path = SCREENSHOTS[key]
    if not path.exists():
        add_callout(doc, "Скриншот недоступен", caption, "warn")
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    run = p.add_run()
    shape = run.add_picture(str(path), width=Inches(width))
    doc_pr = shape._inline.docPr
    doc_pr.set("descr", caption)
    cp = doc.add_paragraph()
    cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cp.paragraph_format.space_after = Pt(10)
    cr = cp.add_run(caption)
    set_run_font(cr, size=8.5, color=TAUPE, italic=True)


def chapter(doc, number: str, title: str, subtitle: str | None = None, page_break=True):
    if page_break:
        doc.add_page_break()
    add_kicker(doc, f"Раздел {number}")
    p = doc.add_paragraph(style="Heading 1")
    r = p.add_run(title)
    set_run_font(r, name="Georgia", size=20, color=INK, bold=True)
    if subtitle:
        add_subtitle(doc, subtitle, size=10.5, after=10)


def add_cover(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(12)
    run = p.add_run()
    run.add_picture(str(ROOT / "public" / "images" / "aurelia-hero.png"), width=Inches(6.72))
    add_kicker(doc, "Aurelia Interiors Studio / Руководство владельца")
    add_title(doc, "Сайт, админ-панель и почтовая переписка", size=27, after=8)
    add_subtitle(
        doc,
        "Пошаговая инструкция от локального запуска до двустороннего чата через Supabase, Resend и Vercel",
        size=12.5,
        after=20,
    )
    table = doc.add_table(rows=1, cols=2)
    set_table_geometry(table, [4680, 4680], 120)
    set_table_borders(table, color=LIGHT_BORDER, size="4")
    data = (("Версия", "1.0"), ("Актуально", "23 июня 2026"))
    for idx, (label, value) in enumerate(data):
        cell = table.rows[0].cells[idx]
        set_cell_shading(cell, IVORY)
        p1 = cell.paragraphs[0]
        r1 = p1.add_run(label.upper())
        set_run_font(r1, size=8, color=BRASS, bold=True)
        p2 = cell.add_paragraph()
        r2 = p2.add_run(value)
        set_run_font(r2, size=10.5, color=INK, bold=True)
    add_callout(
        doc,
        "Важно",
        "Документ не содержит секретных ключей и паролей. Значения вида re_..., whsec_... и service-role нельзя публиковать, отправлять в чат или сохранять в Git.",
        "warn",
    )


def build_document():
    OUT_DOCX.parent.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_document(doc)
    add_cover(doc)

    chapter(doc, "00", "Как пользоваться этим руководством", page_break=True)
    add_body(doc, "Это проектно-эксплуатационный справочник для владельца Aurelia Interiors Studio. Его можно читать последовательно при новой установке или открывать нужный раздел во время обслуживания сайта.")
    add_callout(doc, "Текущий результат", "Сайт размещён на Vercel, данные и авторизация работают через Supabase, отправка и получение писем настроены через Resend, а ответы клиентов могут сохраняться в чат админ-панели.", "ok")
    doc.add_paragraph("Содержание", style="Heading 2")
    add_bullets(doc, [
        "Архитектура и назначение сервисов",
        "Локальный запуск в Visual Studio Code",
        "Supabase: база, миграции и первый администратор",
        "Домен, DNS и deployment на Vercel",
        "Resend: исходящая и входящая почта",
        "Двусторонняя переписка в админ-панели",
        "Проверка, обслуживание и диагностика ошибок",
    ])

    chapter(doc, "01", "Архитектура проекта", "Что где хранится и почему сервисы не заменяют друг друга")
    add_service_table(doc)
    add_flow(doc)
    add_body(doc, "PostgreSQL - это сама система базы данных. Supabase предоставляет управляемый PostgreSQL и добавляет Auth, Storage, API, SQL Editor и политики безопасности. Vercel запускает Next.js и не хранит содержимое сайта как основную базу.")
    add_body(doc, "Изображения бывают двух типов: статические файлы проекта лежат в public/images и входят в deployment; загруженные через админку файлы находятся в Supabase Storage, а их URL и метаданные - в таблице media_assets.")
    add_callout(doc, "Главная мысль", "Код живёт в GitHub, приложение работает на Vercel, данные живут в Supabase, письма проходят через Resend, а домен зарегистрирован в nazwa.pl и обслуживается DNS Vercel.", "note")

    chapter(doc, "02", "Локальный запуск в VS Code", "Windows / PowerShell")
    doc.add_paragraph("2.1. Требования", style="Heading 2")
    add_bullets(doc, ["Node.js 20 или новее", "Visual Studio Code", "Git", "Доступ к репозиторию GitHub", "Аккаунты Supabase, Resend и Vercel"])
    doc.add_paragraph("2.2. Открытие и установка", style="Heading 2")
    add_code(doc, r'''cd "D:\AI\codex site\Kuch CODES"
npm.cmd install
Copy-Item .env.example .env.local''')
    add_body(doc, "На Windows используйте npm.cmd: это обходит частую блокировку npm.ps1 политикой выполнения PowerShell.")
    doc.add_paragraph("2.3. Локальный запуск", style="Heading 2")
    add_code(doc, "npm.cmd run dev")
    add_body(doc, "Откройте http://localhost:3000. Админ-панель доступна по адресу http://localhost:3000/admin/login.")
    doc.add_paragraph("2.4. Проверки перед публикацией", style="Heading 2")
    add_code(doc, "npm.cmd run typecheck\nnpm.cmd run lint\nnpm.cmd run build")

    chapter(doc, "03", "Переменные окружения", "Локальный .env.local и Production в Vercel")
    add_code(doc, '''NEXT_PUBLIC_SUPABASE_URL=https://PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...

RESEND_API_KEY=re_...
EMAIL_FROM=Aurelia Interiors <noreply@aureliainteriors.pl>
OWNER_EMAIL=your-personal-email@gmail.com
EMAIL_REPLY_ADDRESS=reply@aureliainteriors.pl
RESEND_WEBHOOK_SECRET=whsec_...

NEXT_PUBLIC_SITE_URL=https://www.aureliainteriors.pl''')
    add_callout(doc, "Два разных окружения", ".env.local действует только на вашем компьютере. Опубликованный сайт читает Environment Variables проекта Vercel. После изменения переменной Vercel необходим новый deployment.", "warn")
    add_screenshot(doc, "env", "Vercel Environment Variables: значения скрыты, переменные включены для Production и Preview.")
    doc.add_paragraph("Назначение ключевых адресов", style="Heading 2")
    add_bullets(doc, [
        "EMAIL_FROM - адрес, который клиент видит как отправителя.",
        "OWNER_EMAIL - личная почта владельца для уведомлений.",
        "EMAIL_REPLY_ADDRESS - базовый адрес для входящих ответов клиента.",
        "RESEND_WEBHOOK_SECRET - подтверждает, что webhook действительно пришёл от Resend.",
    ])

    chapter(doc, "04", "Supabase: база и администратор", "PostgreSQL, Auth, RLS и Storage")
    doc.add_paragraph("4.1. Первичная схема", style="Heading 2")
    add_numbers(doc, [
        "Откройте Supabase Dashboard и выберите проект.",
        "Перейдите в SQL Editor и откройте New query.",
        "Для нового проекта выполните 001_initial_schema.sql.",
        "Затем выполните 002_inbound_email_threads.sql.",
        "Убедитесь, что запрос завершился сообщением Success.",
    ])
    add_screenshot(doc, "sql", "Supabase SQL Editor: успешное выполнение SQL-запроса.")
    add_callout(doc, "Если lead_status already exists", "Схема уже запускалась частично. Не запускайте 001 повторно вслепую. Для действующего проекта достаточно новой миграции 002; перед удалением объектов всегда делайте резервную копию.", "warn")
    doc.add_paragraph("4.2. Первый администратор", style="Heading 2")
    add_numbers(doc, [
        "Authentication -> Users -> Add user.",
        "Укажите рабочий e-mail и сильный пароль; подтвердите пользователя.",
        "Скопируйте UUID пользователя.",
        "В SQL Editor добавьте профиль администратора командой ниже.",
    ])
    add_code(doc, "insert into public.admin_profiles (id, full_name, is_admin)\nvalues ('AUTH_USER_UUID', 'Właściciel studia', true)\non conflict (id) do update set is_admin = true;")
    add_body(doc, "Пароль хранится в Supabase Auth. Его нельзя записывать в код, .env.example или SQL-миграцию.")
    doc.add_paragraph("4.3. Что хранится в базе", style="Heading 2")
    add_bullets(doc, [
        "site_settings - тексты и контактные данные сайта",
        "services / pricing_packages - услуги и цены",
        "projects / media_assets - реализации и изображения",
        "contact_messages - обращения клиентов",
        "message_replies - входящие и исходящие сообщения переписки",
        "admin_profiles - разрешение доступа к панели",
    ])

    chapter(doc, "05", "Домен и DNS", "nazwa.pl -> Vercel DNS -> сервисы")
    add_body(doc, "Регистратор nazwa.pl остаётся владельцем домена, но nameserver ns1.vercel-dns.com и ns2.vercel-dns.com передают управление DNS в Vercel. После такой делегации новые TXT, MX и CNAME добавляются в Vercel, а не в nazwa.pl.")
    doc.add_paragraph("5.1. DNS для сайта", style="Heading 2")
    add_bullets(doc, ["Подключите aureliainteriors.pl и www.aureliainteriors.pl к проекту Vercel.", "Используйте редирект с корневого домена на www или выбранный canonical URL.", "Не удаляйте записи, созданные Vercel автоматически."])
    doc.add_paragraph("5.2. DNS для Resend Sending", style="Heading 2")
    add_body(doc, "Resend выдаёт DKIM TXT и SPF/MX-записи для поддомена send. Их значения копируются без изменений. Проверенный статус означает, что Resend может отправлять от noreply@aureliainteriors.pl.")
    doc.add_paragraph("5.3. DNS для Resend Receiving", style="Heading 2")
    add_code(doc, "Type: MX\nName: @  (или пустое поле для корневого домена)\nValue: inbound-smtp.eu-west-1.amazonaws.com\nPriority: 10\nTTL: 60 или Auto")
    add_screenshot(doc, "dns", "Vercel DNS: корневая MX-запись Resend Receiving добавлена с приоритетом 10.")
    add_callout(doc, "Не удалять", "Запись MX с именем send относится к исходящей почте. Корневая MX без имени относится к входящей. Они выполняют разные задачи и могут существовать одновременно.", "warn")

    chapter(doc, "06", "Развёртывание на Vercel", "GitHub, Production и кэш")
    doc.add_paragraph("6.1. Обычный deployment", style="Heading 2")
    add_code(doc, "git status\ngit add <нужные файлы>\ngit commit -m \"Describe the change\"\ngit push origin main")
    add_body(doc, "Vercel должен автоматически создать deployment для нового commit ветки main. Дождитесь Ready и убедитесь, что deployment помечен Production.")
    doc.add_paragraph("6.2. Почему Redeploy может быть старым", style="Heading 2")
    add_body(doc, "Redeploy повторно собирает исходники выбранного deployment. Он не загружает свежий commit. Если последний commit GitHub не появился, проверьте Settings -> Git и Production Branch, затем отправьте новый commit.")
    add_code(doc, "git commit --allow-empty -m \"Trigger Vercel deployment\"\ngit push origin main")
    add_screenshot(doc, "deployments", "Диагностика: несколько Redeploy старого commit не содержат новый код.")
    doc.add_paragraph("6.3. Автоматическое обновление публичных страниц", style="Heading 2")
    add_body(doc, "Сохранение в админке вызывает revalidatePath для главной, услуг, цен и реализаций. Дополнительно публичные страницы используют ISR с revalidate = 300, поэтому прямые изменения в Supabase обновляются максимум через несколько минут.")
    add_callout(doc, "Когда нужен deployment", "Для изменения кода или Environment Variables нужен deployment. Для обычного редактирования контента через админку deployment не нужен.", "ok")

    chapter(doc, "07", "Resend: исходящие письма", "Уведомления владельца и ответы клиенту")
    add_body(doc, "После отправки формы API сначала сохраняет обращение в Supabase. Затем Resend отправляет уведомление владельцу и подтверждение клиенту. Ошибка почты не удаляет уже сохранённое обращение.")
    doc.add_paragraph("Потоки исходящих писем", style="Heading 2")
    add_bullets(doc, [
        "Новая форма -> уведомление на OWNER_EMAIL.",
        "Новая форма -> автоматическое подтверждение клиенту.",
        "Ответ администратора -> письмо клиенту и запись в message_replies.",
        "Ответ клиента -> уведомление владельцу со ссылкой на чат.",
    ])
    add_callout(doc, "From и Reply-To", "From остаётся noreply@aureliainteriors.pl. Reply-To для переписки имеет вид reply+<token>@aureliainteriors.pl. Токен позволяет найти конкретный чат и не является паролем администратора.", "note")

    chapter(doc, "08", "Двусторонняя переписка", "Как ответ клиента попадает обратно в админ-панель")
    add_flow(doc)
    doc.add_paragraph("8.1. Миграция переписки", style="Heading 2")
    add_body(doc, "Миграция 002 добавляет reply_token каждому обращению и расширяет message_replies полями direction, sender_email, provider_email_id, internet_message_id и in_reply_to. Старые сообщения администратора сохраняются как outbound.")
    doc.add_paragraph("8.2. Включение Receiving", style="Heading 2")
    add_numbers(doc, [
        "В Resend включите capability Receiving для существующего aureliainteriors.pl.",
        "Добавьте выданную корневую MX-запись в Vercel DNS.",
        "Дождитесь статуса Verified для Sending и Receiving.",
    ])
    add_screenshot(doc, "resend", "Resend: домен подтверждён для отправки и получения писем.")
    doc.add_paragraph("8.3. Webhook", style="Heading 2")
    add_code(doc, "Endpoint: https://www.aureliainteriors.pl/api/webhooks/resend\nEvent: email.received")
    add_body(doc, "После создания webhook скопируйте Signing Secret в RESEND_WEBHOOK_SECRET на Vercel и выполните новый deployment.")
    doc.add_paragraph("8.4. Защита и обработка", style="Heading 2")
    add_bullets(doc, [
        "Подпись webhook проверяется до чтения события.",
        "Полный текст письма загружается через Resend Receiving API.",
        "Токен в адресе определяет обращение.",
        "Адрес отправителя сравнивается с e-mail клиента.",
        "provider_email_id защищает от повторной записи одного письма.",
        "Процитированная история Gmail удаляется перед сохранением.",
    ])

    chapter(doc, "09", "Финальная проверка A-Z", "Тест после Production deployment")
    add_numbers(doc, [
        "Создайте новое обращение через публичную форму.",
        "Убедитесь, что запись появилась в admin/messages и в contact_messages.",
        "Откройте обращение и отправьте ответ через админ-панель.",
        "В Gmail откройте именно новое письмо и нажмите Ответить.",
        "Проверьте получателя: reply+<uuid>@aureliainteriors.pl.",
        "Отправьте короткий текст без вложения.",
        "Через 10-30 секунд обновите чат администратора.",
        "Проверьте пузырь Odpowiedź klienta и уведомление владельца.",
    ])
    add_callout(doc, "Проверка endpoint", "Открытие /api/webhooks/resend в браузере должно вернуть 405 Method Not Allowed. Это нормально: браузер делает GET, а Resend отправляет POST. 404 означает, что новый код ещё не опубликован.", "ok")
    doc.add_paragraph("Чек-лист результата", style="Heading 2")
    add_bullets(doc, [
        "Supabase migration 002 применена",
        "Receiving MX имеет статус Verified",
        "Webhook enabled и слушает email.received",
        "Все Environment Variables доступны Production",
        "Последний commit действительно назначен Production",
        "Новое письмо содержит правильный Reply-To",
    ])

    chapter(doc, "10", "Диагностика проблем", "Быстрые решения по симптомам")
    table = doc.add_table(rows=1, cols=3)
    set_table_geometry(table, [2500, 3220, 3640], 120)
    set_table_borders(table)
    for idx, label in enumerate(("Симптом", "Причина", "Что делать")):
        cell = table.rows[0].cells[idx]
        set_cell_shading(cell, INK)
        r = cell.paragraphs[0].add_run(label)
        set_run_font(r, size=9, color=WHITE, bold=True)
    issues = [
        ("Reply ведёт на Gmail", "Нет EMAIL_REPLY_ADDRESS или старое письмо/deployment", "Проверить Production env, сделать новый deployment и тестировать новое письмо"),
        ("Webhook 404", "Новый маршрут отсутствует в Production", "Проверить commit deployment; не делать Redeploy старой сборки"),
        ("Webhook 405", "GET вместо POST", "Это нормальная проверка существования endpoint"),
        ("Ответ не появился", "Webhook secret, событие или sender mismatch", "Проверить Resend Webhook Logs и Vercel Logs"),
        ("Domain not verified", "DNS ещё не распространился или запись неверна", "Сверить Name/Value/Priority и повторить проверку"),
        ("Контент не обновился", "Старый публичный кэш", "Сохранить через админку; проверить revalidatePath и ISR"),
        ("cookies outside request scope", "Request-scoped Supabase client вызван при static generation", "Для публичного чтения использовать cookie-free public client"),
        ("lead_status already exists", "001 запускалась ранее", "Не повторять всю схему; применить только отсутствующую миграцию"),
    ]
    for row_idx, issue in enumerate(issues, start=1):
        cells = table.add_row().cells
        for idx, width in enumerate((2500, 3220, 3640)):
            set_cell_width(cells[idx], width)
            set_cell_margins(cells[idx], top=110, bottom=110, start=130, end=130)
        if row_idx % 2 == 0:
            for cell in cells:
                set_cell_shading(cell, IVORY)
        for idx, text in enumerate(issue):
            r = cells[idx].paragraphs[0].add_run(text)
            set_run_font(r, size=8.7, bold=(idx == 0), color=SAGE if idx == 0 else INK)
    doc.add_paragraph()

    chapter(doc, "11", "Безопасность и обслуживание", "Что нельзя забывать после запуска")
    add_bullets(doc, [
        "Никогда не добавляйте .env.local в Git.",
        "После публикации API-ключа в скриншоте немедленно создайте новый ключ и отзовите старый.",
        "Service-role Supabase используется только на сервере и не получает префикс NEXT_PUBLIC_.",
        "Webhook принимает событие только с действительной подписью Resend.",
        "Регулярно проверяйте Supabase Database Backups и журналы Vercel/Resend.",
        "Создавайте новых администраторов через Supabase Auth и явно выдавайте is_admin.",
        "Перед изменением SQL-схемы делайте резервную копию и используйте новую миграцию.",
    ])
    doc.add_paragraph("Рекомендуемый ежемесячный контроль", style="Heading 2")
    add_numbers(doc, [
        "Проверить форму контакта и одно тестовое письмо.",
        "Проверить статус домена и webhook Resend.",
        "Проверить последние ошибки Vercel Logs.",
        "Проверить объём Supabase Storage и таблицы сообщений.",
        "Обновить зависимости отдельной веткой и повторить typecheck/lint/build.",
    ])

    chapter(doc, "12", "Краткая карта действий", "Когда нужно быстро восстановить систему")
    add_callout(doc, "Новый компьютер", "Клонировать GitHub -> npm.cmd install -> создать .env.local -> npm.cmd run dev.", "note")
    add_callout(doc, "Новая база Supabase", "Выполнить 001 -> 002 -> создать Auth user -> добавить admin_profiles -> обновить ключи Vercel.", "note")
    add_callout(doc, "Новый домен", "Добавить домен в Vercel -> делегировать nameserver -> добавить Resend DNS -> обновить EMAIL_FROM, EMAIL_REPLY_ADDRESS и NEXT_PUBLIC_SITE_URL.", "note")
    add_callout(doc, "Изменился только текст", "Использовать админ-панель. Git push и deployment не нужны.", "ok")
    add_callout(doc, "Изменился код или env", "Commit/push или Redeploy после изменения env. Проверить, что Production использует новый commit.", "ok")

    doc.add_paragraph()
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("AURELIA INTERIORS STUDIO")
    set_run_font(r, name="Georgia", size=14, color=INK, bold=True)
    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = p2.add_run("Редактируемый мастер-документ: меняйте текст в DOCX и экспортируйте новую PDF-версию.")
    set_run_font(r2, size=9, color=TAUPE, italic=True)

    doc.core_properties.title = "Aurelia Interiors Studio - Инструкция A-Z"
    doc.core_properties.subject = "Next.js, Supabase, Resend, Vercel и админ-панель"
    doc.core_properties.author = "Aurelia Interiors Studio"
    doc.core_properties.keywords = "Aurelia, Next.js, Supabase, Resend, Vercel, инструкция"
    doc.save(OUT_DOCX)
    print(OUT_DOCX)


if __name__ == "__main__":
    build_document()
