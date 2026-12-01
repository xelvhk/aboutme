# Автолента Instagram в AI Studio

AI Studio показывает отдельный блок для каждого профиля. У профиля есть ссылка на оригинал, а у каждой карточки — ссылка на публикацию. Подключённый профиль показывает до шести свежих публикаций и Reels; порядок карточек определяется временем публикации. При ошибке синхронизации GitHub Pages продолжает отдавать последнюю успешную сборку.

## Подключение профилей

1. В [Meta App Dashboard](https://developers.facebook.com/apps/) открой **AI Studio Portfolio → API setup with Unified login → Сгенерируйте маркеры доступа**. Для теста профессиональный аккаунт должен принять приглашение **Тестировщик Instagram**. Выбери **Сгенерировать маркер** для `@jagnawilga` и `@_xelvhk_` и проверь экран согласия для каждого. Автоленте нужен `instagram_basic`. Если Meta требует доступ к Direct или другие права, остановись на экране согласия. [Документация Meta](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started#generate-a-test-access-token)
2. В [Settings → Environments](https://github.com/xelvhk/aboutme/settings/environments) создай окружение `instagram-sync`. В **Deployment branches and tags** выбери **Selected branches and tags**, добавь правило типа **Branch** для `main`. Оставь **Required reviewers** выключенным, чтобы синхронизация по расписанию могла работать самостоятельно. В разделе **Environment secrets** добавь отдельные секреты `INSTAGRAM_TOKEN_JAGNAWILGA` и `INSTAGRAM_TOKEN__XELVHK_`. В каждый вставь токен соответствующего профиля. Проверь срок действия в Meta и обнови секрет до истечения срока. Если уже создал прежний секрет `AI_STUDIO_INSTAGRAM_TOKENS`, удали его после переноса значения. [Документация GitHub](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
3. После появления workflow в `main` запусти **Sync Instagram and publish AI Studio** с выключенным параметром **publish**. Ветка GitHub Pages останется действующим источником. Убедись, что синхронизация и сборка прошли и артефакт `instagram-post-links` содержит ожидаемые ссылки.
4. Выбери **GitHub Actions** в [Settings → Pages](https://github.com/xelvhk/aboutme/settings/pages), повтори запуск с включённым **publish** и проверь [AI Studio](https://xelvhk.github.io/aboutme/#/ai-studio). После переключения эта задача публикует сайт. [Документация GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

Workflow запускается каждые шесть часов и по запросу. Токен передаётся только шагу синхронизации, который проверяет имя аккаунта перед чтением публикаций. Задача сборки получает JSON со ссылками на посты из артефакта текущего запуска. При подозрении на утечку отзови доступ приложения в Meta и замени секрет после получения нового токена.

## Добавление следующего аккаунта

Добавь имя без `@` в [`aiStudioInstagram.json`](../src/data/aiStudioInstagram.json). Значение `null` включает автоматическую синхронизацию, массив URL задаёт ручную подборку. Для нового автоматического профиля создай отдельный секрет в `instagram-sync` и добавь его в `env` шага **Fetch Instagram post links** в [workflow](../.github/workflows/ai-studio-pages.yml). Имя секрета состоит из `INSTAGRAM_TOKEN_` и ника заглавными буквами. Точки в нике замени на подчёркивания. Для `@_xelvhk_` это `INSTAGRAM_TOKEN__XELVHK_`. Страница создаст отдельный блок для профиля.

## Проверки

```bash
node --test scripts/sync-instagram-posts.test.js
npm test -- --watchAll=false --runInBand
npm run build
```

Первый тест проверяет группировку, очистку и порядок ссылок, соответствие токена профилю и обработку сетевого сбоя. Тест страницы проверяет отдельные блоки аккаунтов. После настройки секрета проверь первый успешный запуск и воспроизведение реального Reel на сайте.
