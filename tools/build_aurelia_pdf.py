from __future__ import annotations

import html
from pathlib import Path

from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    Image,
    KeepTogether,
    ListFlowable,
    ListItem,
    PageBreak,
    PageTemplate,
    Paragraph,
    Preformatted,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(r"D:\AI\codex site\Kuch CODES")
OUT = ROOT / "output" / "pdf" / "Aurelia_Interiors_Instrukcja_A-Z.pdf"

SCREENSHOTS = {
    "sql": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-195143d6-7636-4fb5-8560-8e7ecaa848ea.png"),
    "dns": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-3b4ae958-6c28-44ba-b958-ce9290aed3ba.png"),
    "resend": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-2bde698d-8731-4913-8e66-8625e3330605.png"),
    "env": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-0517f7b4-d918-4254-8560-6b6458362bcd.png"),
    "deployments": Path(r"C:\Users\Egor\AppData\Local\Temp\codex-clipboard-4d34fb03-135d-4185-bbc5-82df0279f418.png"),
}

INK = colors.HexColor("#25221E")
IVORY = colors.HexColor("#F5F1EA")
BRASS = colors.HexColor("#B78D55")
TAUPE = colors.HexColor("#7A7168")
SAGE = colors.HexColor("#52685A")
PALE_SAGE = colors.HexColor("#E8EFEA")
PALE_GOLD = colors.HexColor("#F3EBDD")
PALE_RED = colors.HexColor("#F6E7E3")
RED = colors.HexColor("#9C3F32")
LIGHT_BORDER = colors.HexColor("#D9D1C8")


pdfmetrics.registerFont(TTFont("Calibri", r"C:\Windows\Fonts\calibri.ttf"))
pdfmetrics.registerFont(TTFont("Calibri-Bold", r"C:\Windows\Fonts\calibrib.ttf"))
pdfmetrics.registerFont(TTFont("Georgia", r"C:\Windows\Fonts\georgia.ttf"))
pdfmetrics.registerFont(TTFont("Georgia-Bold", r"C:\Windows\Fonts\georgiab.ttf"))
pdfmetrics.registerFont(TTFont("Consolas", r"C:\Windows\Fonts\consola.ttf"))


styles = getSampleStyleSheet()
BODY = ParagraphStyle("BodyAurelia", fontName="Calibri", fontSize=10.2, leading=13.2, textColor=INK, spaceAfter=7)
SMALL = ParagraphStyle("SmallAurelia", parent=BODY, fontSize=8.5, leading=10.5, textColor=TAUPE)
KICKER = ParagraphStyle("Kicker", parent=SMALL, fontName="Calibri-Bold", textColor=BRASS, spaceAfter=5, uppercase=True)
TITLE = ParagraphStyle("TitleAurelia", fontName="Georgia-Bold", fontSize=25, leading=29, textColor=INK, spaceAfter=8)
SUBTITLE = ParagraphStyle("SubtitleAurelia", fontName="Calibri", fontSize=12, leading=15.5, textColor=TAUPE, spaceAfter=16)
H1 = ParagraphStyle("H1Aurelia", fontName="Georgia-Bold", fontSize=19, leading=23, textColor=INK, spaceBefore=4, spaceAfter=11, keepWithNext=True)
H2 = ParagraphStyle("H2Aurelia", fontName="Georgia-Bold", fontSize=13.5, leading=16.5, textColor=BRASS, spaceBefore=12, spaceAfter=7, keepWithNext=True)
H3 = ParagraphStyle("H3Aurelia", fontName="Calibri-Bold", fontSize=10.8, leading=13, textColor=SAGE, spaceBefore=9, spaceAfter=5, keepWithNext=True)
CODE = ParagraphStyle("CodeAurelia", fontName="Consolas", fontSize=7.9, leading=10.2, textColor=colors.white, leftIndent=8, rightIndent=8, spaceBefore=2, spaceAfter=2)
CAPTION = ParagraphStyle("CaptionAurelia", parent=SMALL, alignment=TA_CENTER, fontSize=8, leading=10, spaceBefore=4, spaceAfter=10)


def header_footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Calibri-Bold", 7.5)
    canvas.setFillColor(TAUPE)
    canvas.drawString(0.88 * inch, 10.56 * inch, "AURELIA INTERIORS STUDIO  /  TECHNICAL MANUAL")
    canvas.setFont("Calibri", 7.5)
    canvas.drawRightString(7.62 * inch, 0.38 * inch, f"Aurelia Interiors  |  {doc.page}")
    canvas.restoreState()


def P(text, style=BODY):
    return Paragraph(html.escape(text).replace("\n", "<br/>"), style)


def heading(text, level=2):
    return Paragraph(html.escape(text), H1 if level == 1 else H2 if level == 2 else H3)


def code(text):
    box = Table([[Preformatted(text.strip(), CODE)]], colWidths=[6.5 * inch])
    box.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), INK),
        ("BOX", (0, 0), (-1, -1), 0.5, INK),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return [box, Spacer(1, 6)]


def callout(title, body, kind="note"):
    fill, accent = {
        "note": (PALE_GOLD, BRASS),
        "ok": (PALE_SAGE, SAGE),
        "warn": (PALE_RED, RED),
    }[kind]
    title_p = Paragraph(html.escape(title.upper()), ParagraphStyle("CallTitle", parent=SMALL, fontName="Calibri-Bold", textColor=accent, spaceAfter=3))
    body_p = Paragraph(html.escape(body), ParagraphStyle("CallBody", parent=BODY, fontSize=9.7, leading=12.5, spaceAfter=0))
    table = Table([[title_p], [body_p]], colWidths=[6.5 * inch])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), fill),
        ("BOX", (0, 0), (-1, -1), 1.0, accent),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, 0), 9),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 2),
        ("TOPPADDING", (0, 1), (-1, 1), 2),
        ("BOTTOMPADDING", (0, 1), (-1, 1), 10),
    ]))
    return [KeepTogether([table]), Spacer(1, 7)]


def bullet_list(items, numbered=False):
    options = {
        "bulletType": "1" if numbered else "bullet",
        "leftIndent": 20,
        "bulletFontName": "Calibri-Bold",
        "bulletFontSize": 9,
        "bulletColor": BRASS if numbered else SAGE,
        "spaceAfter": 7,
    }
    options["start"] = "1" if numbered else "circle"
    return ListFlowable(
        [ListItem(P(item), leftIndent=12) for item in items],
        **options,
    )


def image_block(path: Path, caption: str, max_width=6.35 * inch, max_height=4.7 * inch):
    if not path.exists():
        return callout("Скриншот недоступен", caption, "warn")
    with PILImage.open(path) as img:
        width, height = img.size
    scale = min(max_width / width, max_height / height)
    picture = Image(str(path), width=width * scale, height=height * scale)
    picture.hAlign = "CENTER"
    return [picture, Paragraph(html.escape(caption), CAPTION)]


def service_table():
    data = [["Сервис", "Роль в проекте"],
            ["VS Code", "Редактирование проекта, терминал и Git-команды"],
            ["GitHub", "Хранение кода и источник deployment для Vercel"],
            ["Vercel", "Хостинг Next.js, Production env, DNS и deployment"],
            ["Supabase", "PostgreSQL, Auth, Storage, таблицы и RLS"],
            ["Resend", "Исходящие письма, Receiving и webhook"],
            ["nazwa.pl", "Регистратор; nameserver переданы Vercel"]]
    rows = [[Paragraph(html.escape(c), SMALL if r else ParagraphStyle("TH", parent=SMALL, fontName="Calibri-Bold", textColor=colors.white)) for c in row] for r, row in enumerate(data)]
    t = Table(rows, colWidths=[1.65 * inch, 4.85 * inch], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), INK),
        ("GRID", (0, 0), (-1, -1), 0.45, LIGHT_BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("BACKGROUND", (0, 2), (-1, 2), IVORY),
        ("BACKGROUND", (0, 4), (-1, 4), IVORY),
        ("BACKGROUND", (0, 6), (-1, 6), IVORY),
        ("TEXTCOLOR", (0, 1), (0, -1), SAGE),
        ("FONTNAME", (0, 1), (0, -1), "Calibri-Bold"),
    ]))
    return t


def flow_table():
    data = [[Paragraph(x, ParagraphStyle("Flow", parent=SMALL, fontName="Calibri-Bold", textColor=colors.white, alignment=TA_CENTER)) for x in ("Клиент", "Next.js", "Supabase", "Resend", "Админ")]]
    t = Table(data, colWidths=[1.15 * inch, 1.35 * inch, 1.25 * inch, 1.2 * inch, 1.55 * inch])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, 0), SAGE),
        ("BACKGROUND", (1, 0), (3, 0), INK),
        ("BACKGROUND", (4, 0), (4, 0), SAGE),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.white),
        ("INNERGRID", (0, 0), (-1, -1), 2, colors.white),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ]))
    return [t, Paragraph("форма -> API -> PostgreSQL -> e-mail -> webhook -> чат", CAPTION)]


def chapter(story, number, title, subtitle=None):
    story.append(PageBreak())
    story.append(Paragraph(f"РАЗДЕЛ {number}", KICKER))
    story.append(Paragraph(html.escape(title), H1))
    if subtitle:
        story.append(Paragraph(html.escape(subtitle), SUBTITLE))


def build_pdf():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = BaseDocTemplate(
        str(OUT), pagesize=letter,
        rightMargin=0.88 * inch, leftMargin=0.88 * inch,
        topMargin=0.72 * inch, bottomMargin=0.62 * inch,
        title="Aurelia Interiors Studio - Инструкция A-Z",
        author="Aurelia Interiors Studio",
        subject="Next.js, Supabase, Resend, Vercel и админ-панель",
    )
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="body")
    doc.addPageTemplates([PageTemplate(id="aurelia", frames=frame, onPage=header_footer)])
    s = []

    hero = ROOT / "public" / "images" / "aurelia-hero.png"
    s += image_block(hero, "", max_width=6.72 * inch, max_height=4.48 * inch)[:1]
    s.append(Spacer(1, 10))
    s.append(Paragraph("AURELIA INTERIORS STUDIO / РУКОВОДСТВО ВЛАДЕЛЬЦА", KICKER))
    s.append(Paragraph("Сайт, админ-панель<br/>и почтовая переписка", TITLE))
    s.append(Paragraph("Пошаговая инструкция от локального запуска до двустороннего чата через Supabase, Resend и Vercel", SUBTITLE))
    meta = Table([[P("ВЕРСИЯ\n1.0", SMALL), P("АКТУАЛЬНО\n23 июня 2026", SMALL)]], colWidths=[3.25 * inch, 3.25 * inch])
    meta.setStyle(TableStyle([("BACKGROUND", (0,0), (-1,-1), IVORY), ("BOX", (0,0), (-1,-1), .5, LIGHT_BORDER), ("INNERGRID", (0,0), (-1,-1), .5, LIGHT_BORDER), ("LEFTPADDING", (0,0), (-1,-1), 12), ("TOPPADDING", (0,0), (-1,-1), 8), ("BOTTOMPADDING", (0,0), (-1,-1), 8)]))
    s.append(meta); s.append(Spacer(1, 10))
    s += callout("Важно", "Документ не содержит секретных ключей. Значения re_..., whsec_... и service-role нельзя публиковать, отправлять в чат или сохранять в Git.", "warn")

    chapter(s, "00", "Как пользоваться руководством")
    s.append(P("Это проектно-эксплуатационный справочник владельца Aurelia Interiors Studio. Его можно читать последовательно при новой установке или открывать нужный раздел во время обслуживания."))
    s += callout("Текущий результат", "Сайт работает на Vercel, данные и авторизация - через Supabase, письма - через Resend, ответы клиентов сохраняются в чат админ-панели.", "ok")
    s.append(heading("Содержание", 2))
    s.append(bullet_list(["Архитектура сервисов", "Локальный запуск", "Supabase и администратор", "Домен, DNS и Vercel", "Resend и двусторонняя почта", "Проверка и диагностика"]))

    chapter(s, "01", "Архитектура проекта", "Что где хранится и почему сервисы не заменяют друг друга")
    s.append(service_table()); s.append(Spacer(1, 10)); s += flow_table()
    s.append(P("PostgreSQL - система базы данных. Supabase предоставляет управляемый PostgreSQL и добавляет Auth, Storage, API, SQL Editor и политики безопасности. Vercel запускает Next.js, но не заменяет основную базу."))
    s.append(P("Статические изображения проекта лежат в public/images. Файлы, загруженные администратором, находятся в Supabase Storage, а URL и метаданные - в media_assets."))
    s += callout("Главная мысль", "Код живёт в GitHub, приложение - на Vercel, данные - в Supabase, письма - в Resend, домен зарегистрирован в nazwa.pl.", "note")

    chapter(s, "02", "Локальный запуск в VS Code", "Windows / PowerShell")
    s.append(heading("2.1. Требования", 2)); s.append(bullet_list(["Node.js 20+", "Visual Studio Code", "Git", "Доступ к GitHub", "Аккаунты Supabase, Resend и Vercel"]))
    s.append(heading("2.2. Установка", 2)); s += code('cd "D:\\AI\\codex site\\Kuch CODES"\nnpm.cmd install\nCopy-Item .env.example .env.local')
    s.append(P("На Windows используйте npm.cmd, чтобы не упираться в блокировку npm.ps1."))
    s.append(heading("2.3. Запуск", 2)); s += code("npm.cmd run dev")
    s.append(P("Публичный сайт: http://localhost:3000. Админ-панель: http://localhost:3000/admin/login."))
    s.append(heading("2.4. Проверки", 2)); s += code("npm.cmd run typecheck\nnpm.cmd run lint\nnpm.cmd run build")

    chapter(s, "03", "Переменные окружения", "Локальный .env.local и Production в Vercel")
    s += code("""NEXT_PUBLIC_SUPABASE_URL=https://PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...

RESEND_API_KEY=re_...
EMAIL_FROM=Aurelia Interiors <noreply@aureliainteriors.pl>
OWNER_EMAIL=your-personal-email@gmail.com
EMAIL_REPLY_ADDRESS=reply@aureliainteriors.pl
RESEND_WEBHOOK_SECRET=whsec_...

NEXT_PUBLIC_SITE_URL=https://www.aureliainteriors.pl""")
    s += callout("Два окружения", ".env.local используется только локально. Production читает настройки Vercel. После изменения Vercel env нужен новый deployment.", "warn")
    s += image_block(SCREENSHOTS["env"], "Vercel Environment Variables: значения скрыты; Production и Preview включены.")
    s.append(heading("Назначение адресов", 2)); s.append(bullet_list(["EMAIL_FROM - видимый отправитель", "OWNER_EMAIL - уведомления владельца", "EMAIL_REPLY_ADDRESS - база входящего адреса", "RESEND_WEBHOOK_SECRET - проверка подписи Resend"]))

    chapter(s, "04", "Supabase: база и администратор", "PostgreSQL, Auth, RLS и Storage")
    s.append(heading("4.1. Миграции", 2)); s.append(bullet_list(["SQL Editor -> New query", "Новый проект: сначала 001_initial_schema.sql", "Затем 002_inbound_email_threads.sql", "Проверить ответ Success"], numbered=True))
    s += image_block(SCREENSHOTS["sql"], "Supabase SQL Editor: успешное выполнение запроса.", max_width=2.7 * inch)
    s += callout("lead_status already exists", "001 уже выполнялась. Для действующего проекта применяйте только новую миграцию 002; не удаляйте объекты без резервной копии.", "warn")
    s.append(heading("4.2. Первый администратор", 2)); s.append(bullet_list(["Authentication -> Users -> Add user", "Создать пользователя и подтвердить e-mail", "Скопировать UUID", "Добавить admin_profiles SQL-командой"], numbered=True))
    s += code("insert into public.admin_profiles (id, full_name, is_admin)\nvalues ('AUTH_USER_UUID', 'Właściciel studia', true)\non conflict (id) do update set is_admin = true;")
    s.append(P("Пароль хранится в Supabase Auth и никогда не записывается в код."))
    s.append(heading("4.3. Основные таблицы", 2)); s.append(bullet_list(["site_settings - тексты сайта", "services / pricing_packages - услуги и цены", "projects / media_assets - портфолио и файлы", "contact_messages - обращения", "message_replies - переписка", "admin_profiles - права администратора"]))

    chapter(s, "05", "Домен и DNS", "nazwa.pl -> Vercel DNS -> сервисы")
    s.append(P("nazwa.pl остаётся регистратором. Nameserver ns1.vercel-dns.com и ns2.vercel-dns.com передают управление DNS в Vercel. После делегации TXT, MX и CNAME добавляются в Vercel."))
    s.append(heading("5.1. DNS сайта", 2)); s.append(bullet_list(["Подключить aureliainteriors.pl и www", "Выбрать canonical URL и редирект", "Не удалять автоматические записи Vercel"]))
    s.append(heading("5.2. Resend Sending", 2)); s.append(P("DKIM TXT и SPF/MX для имени send копируются из Resend без изменений. Verified позволяет отправлять от noreply@aureliainteriors.pl."))
    s.append(heading("5.3. Resend Receiving", 2)); s += code("Type: MX\nName: @ (или пусто)\nValue: inbound-smtp.eu-west-1.amazonaws.com\nPriority: 10\nTTL: 60 или Auto")
    s += image_block(SCREENSHOTS["dns"], "Vercel DNS: корневая MX-запись Receiving с приоритетом 10.", max_width=4.4 * inch)
    s += callout("Не удалять", "MX send относится к отправке, корневая MX - к входящим письмам. Это разные записи.", "warn")

    chapter(s, "06", "Deployment на Vercel", "GitHub, Production и обновление кэша")
    s.append(heading("6.1. Обычная публикация", 2)); s += code("git status\ngit add <нужные файлы>\ngit commit -m \"Describe the change\"\ngit push origin main")
    s.append(P("Deployment должен соответствовать новому commit main, иметь статус Ready и метку Production."))
    s.append(heading("6.2. Redeploy старого commit", 2)); s.append(P("Redeploy пересобирает выбранную старую версию и не загружает свежий commit. Если Git webhook не сработал:")); s += code("git commit --allow-empty -m \"Trigger Vercel deployment\"\ngit push origin main")
    s += image_block(SCREENSHOTS["deployments"], "Несколько Redeploy старого commit не содержат новый код.")
    s.append(heading("6.3. Публичный кэш", 2)); s.append(P("Админские сохранения вызывают revalidatePath. Дополнительный ISR revalidate=300 обновляет данные, изменённые напрямую в Supabase, максимум через несколько минут."))
    s += callout("Когда нужен deployment", "Код или Environment Variables - нужен. Обычный контент через админку - не нужен.", "ok")

    chapter(s, "07", "Resend: исходящие письма")
    s.append(P("Форма сначала сохраняет контакт в Supabase, затем отправляет уведомление владельцу и подтверждение клиенту. Ошибка e-mail не удаляет сохранённое обращение."))
    s.append(heading("Потоки", 2)); s.append(bullet_list(["Форма -> OWNER_EMAIL", "Форма -> подтверждение клиенту", "Ответ админа -> клиент и message_replies", "Ответ клиента -> уведомление владельцу"]))
    s += callout("From и Reply-To", "From: noreply@aureliainteriors.pl. Reply-To: reply+<token>@aureliainteriors.pl. Токен связывает письмо с правильным чатом.", "note")

    chapter(s, "08", "Двусторонняя переписка", "Ответ Gmail -> Resend -> webhook -> Supabase -> админ-чат")
    s += flow_table()
    s.append(heading("8.1. Миграция", 2)); s.append(P("002 добавляет reply_token и поля direction, sender_email, provider_email_id, internet_message_id и in_reply_to. Старые ответы сохраняются как outbound."))
    s.append(heading("8.2. Receiving", 2)); s.append(bullet_list(["Включить Receiving для aureliainteriors.pl", "Добавить корневую MX в Vercel", "Дождаться Verified"], numbered=True))
    s += image_block(SCREENSHOTS["resend"], "Resend: домен готов отправлять и принимать письма.", max_width=3.3 * inch)
    s.append(heading("8.3. Webhook", 2)); s += code("Endpoint: https://www.aureliainteriors.pl/api/webhooks/resend\nEvent: email.received")
    s.append(P("Signing Secret сохраняется как RESEND_WEBHOOK_SECRET в Vercel; после изменения выполняется новый deployment."))
    s.append(heading("8.4. Защита", 2)); s.append(bullet_list(["Проверка подписи", "Получение полного текста через API", "Поиск чата по токену", "Сравнение отправителя", "Дедупликация provider_email_id", "Удаление цитируемой истории Gmail"]))

    chapter(s, "09", "Финальная проверка A-Z")
    s.append(bullet_list(["Отправить новое обращение", "Проверить contact_messages и admin/messages", "Ответить через админку", "Открыть новое письмо в Gmail", "Проверить reply+<uuid>@aureliainteriors.pl", "Отправить короткий ответ", "Подождать 10-30 секунд", "Проверить Odpowiedź klienta и уведомление"], numbered=True))
    s += callout("Endpoint 405", "GET /api/webhooks/resend должен вернуть 405 Method Not Allowed. Это норма. 404 означает, что маршрут не опубликован.", "ok")
    s.append(heading("Контрольный список", 2)); s.append(bullet_list(["Migration 002 применена", "Receiving MX Verified", "Webhook enabled / email.received", "Production env заполнены", "Production использует новый commit", "Новое письмо содержит правильный Reply-To"]))

    chapter(s, "10", "Диагностика проблем")
    raw = [
        ("Reply ведёт на Gmail", "Нет EMAIL_REPLY_ADDRESS, старый deployment или старое письмо", "Проверить env, новый deployment и новое письмо"),
        ("Webhook 404", "Маршрут не в Production", "Проверить commit deployment"),
        ("Webhook 405", "Браузер сделал GET", "Это нормальный результат"),
        ("Ответ не появился", "Secret/event/sender mismatch", "Resend Webhook Logs + Vercel Logs"),
        ("Domain not verified", "DNS неверен или ещё не обновился", "Сверить Name/Value/Priority"),
        ("Контент старый", "Публичный кэш", "Сохранить через админку; проверить ISR"),
        ("cookies outside request scope", "Request client при static generation", "Cookie-free public Supabase client"),
        ("lead_status already exists", "001 уже запускалась", "Применить только отсутствующую миграцию"),
    ]
    data = [[Paragraph(x, ParagraphStyle("DiagHead", parent=SMALL, fontName="Calibri-Bold", textColor=colors.white)) for x in ("Симптом", "Причина", "Что делать")]]
    for row in raw:
        data.append([Paragraph(html.escape(x), ParagraphStyle("Diag", parent=SMALL, fontSize=7.8, leading=9.7, textColor=INK)) for x in row])
    t = Table(data, colWidths=[1.7*inch, 2.25*inch, 2.55*inch], repeatRows=1)
    style = [("BACKGROUND", (0,0), (-1,0), INK), ("GRID", (0,0), (-1,-1), .4, LIGHT_BORDER), ("VALIGN", (0,0), (-1,-1), "MIDDLE"), ("LEFTPADDING", (0,0), (-1,-1), 6), ("RIGHTPADDING", (0,0), (-1,-1), 6), ("TOPPADDING", (0,0), (-1,-1), 6), ("BOTTOMPADDING", (0,0), (-1,-1), 6)]
    for row in range(2, len(data), 2): style.append(("BACKGROUND", (0,row), (-1,row), IVORY))
    t.setStyle(TableStyle(style)); s.append(t)

    chapter(s, "11", "Безопасность и обслуживание")
    s.append(bullet_list(["Не добавлять .env.local в Git", "После утечки ключа отозвать и заменить его", "Service-role только на сервере", "Проверять подпись webhook", "Контролировать Supabase backups и Vercel/Resend logs", "Выдавать admin только через admin_profiles", "Изменять схему отдельными миграциями"]))
    s.append(heading("Ежемесячный контроль", 2)); s.append(bullet_list(["Тест формы и письма", "Статус домена и webhook", "Ошибки Vercel Logs", "Storage и таблицы Supabase", "Обновления зависимостей через отдельную ветку"], numbered=True))

    chapter(s, "12", "Краткая карта действий")
    s += callout("Новый компьютер", "Клонировать GitHub -> npm.cmd install -> .env.local -> npm.cmd run dev.", "note")
    s += callout("Новая база", "001 -> 002 -> Auth user -> admin_profiles -> обновить ключи Vercel.", "note")
    s += callout("Новый домен", "Vercel domain -> nameserver -> Resend DNS -> обновить EMAIL_FROM, EMAIL_REPLY_ADDRESS и SITE_URL.", "note")
    s += callout("Изменился только текст", "Использовать админку. Git push не нужен.", "ok")
    s += callout("Изменился код или env", "Commit/push либо deployment после env. Проверить Production commit.", "ok")
    s.append(Spacer(1, 22)); s.append(Paragraph("AURELIA INTERIORS STUDIO", ParagraphStyle("End", parent=TITLE, fontSize=15, leading=18, alignment=TA_CENTER)))
    s.append(Paragraph("Редактируйте DOCX и экспортируйте новую PDF-версию после изменений.", ParagraphStyle("EndSub", parent=SMALL, alignment=TA_CENTER)))

    doc.build(s)
    print(OUT)


if __name__ == "__main__":
    build_pdf()
