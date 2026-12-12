# FDR-бот (назва репозиторію історично неточна)

> Назва репозиторію — `osbb-Business-Proposal` — не відповідає вмісту.
> Це **не** бот/агент для ОСББ чи ЖКГ. Це Telegram-бот для автоматичного
> щотижневого збору статусу проєктів від проєктних менеджерів (FDR —
> "Friday Delivery Report" / щотижневий звіт) у проєктній/архітектурній
> компанії (`.env.example` містить приклад `COMPANY_NAME=ABMK`).

## Навіщо він існує

Проблема: без автоматизації COO/власнику доводиться вручну ганятися за PM-ами
щоп'ятниці, щоб зібрати дані про готовність проєктів, маржу і ризики.
Цей бот знімає цю роботу з людини:

1. **Щоп'ятниці о 16:00** бот сам пише кожному PM у Telegram і проводить
   його через 11-кроковий опитувальник по кожному активному проєкту
   (`handlers/fdr_flow.py`): фактична/планова готовність %, години до кінця
   (план/ETC), сума і дата наступного акту, планова/прогнозна маржа %,
   план на наступний тиждень, коментарі, проблеми, потреба в допомозі.
2. **18:00** — нагадування тим, хто ще не заповнив.
3. **20:00** — дедлайн: незаповнені звіти позначаються як `missing`,
   власнику надсилається список, хто що пропустив.
4. **Субота 08:00** — власнику автоматично йде CSV-знімок портфеля проєктів.
5. **Понеділок 09:00** — AI-summary (Claude API) по топ-10 проєктах:
   оцінка здоров'я портфеля, топ-3 ризики, рекомендовані дії
   (`ai/summary.py`). Позначає `margin_risk` (маржа < 25%) і
   `schedule_risk` (факт відстає від плану на 10+ п.п.).

Усі розкладки запускає `scheduler/jobs.py` (APScheduler, cron-тригери).

## Команди

**PM** (`handlers/pm_commands.py`):
- `/fdr` — заповнити звіт вручну
- `/myprojects` — список активних проєктів
- `/status` — статус заповнення звітів за поточний тиждень

**Admin/Owner** (`handlers/admin_commands.py`):
- `/adduser <telegram_id> <ім'я> <роль>` — додати користувача (`owner|pm|executor|admin`)
- `/addproject <код> <назва> <pm_id> <сума> <год> <маржа_%> [дата]`
- `/setplan <код> <поле> <значення>` — редагувати план проєкту
- `/trigger_fdr` — ручний запуск опитування для всіх PM (тест/аварійний режим)
- `/trigger_summary` — ручна відправка AI-summary власнику
- `/export [YYYY-MM-DD]` — CSV звіту FDR + знімок портфеля

## Технічний стек

- **Python 3.11** (`runtime.txt`), **aiogram 3** (Telegram bot framework, FSM)
- **Supabase (PostgreSQL)** — БД (`database/`); схема — `migrations/001_init.sql`
  (таблиці `users`, `projects`, `weekly_fdr`, `fsm_storage`)
- **APScheduler** — щотижневі cron-джоби
- **Anthropic API (Claude)** — генерація AI-summary (опційно,
  якщо не вказано `ANTHROPIC_API_KEY` — джоба просто не реєструється)
- **Google Sheets / CSV** — експорт (`sheets/`)
- Деплой — Railway (`Procfile`, `railway.toml`: `worker: python main.py`)

## Налаштування

1. Скопіювати `.env.example` → `.env` і заповнити:
   `TELEGRAM_BOT_TOKEN`, `ANTHROPIC_API_KEY` (опційно), `OWNER_TELEGRAM_ID`,
   `COMPANY_NAME`, `SUPABASE_URL`, `SUPABASE_KEY` (service_role, не anon)
2. Виконати `migrations/001_init.sql` в Supabase SQL Editor
3. `pip install -r requirements.txt && python main.py`

## Знімок структури коду

Структуру й залежності файлів цього репозиторію описує граф у
`graphify-out/` (`graph.json`, `GRAPH_REPORT.md`, `graph.html`) — див.
`.graphify`/CLAUDE.md для деталей інструмента, яким його згенеровано.
