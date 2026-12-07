# №10 зертханалық жұмыс. CI/CD, DevOps және DORA метрикалары

## Зертханалық жұмыс нөмірі

№10

## Жұмыстың тақырыбы

CI/CD, DevOps және DORA метрикалары.

## Жұмыстың мақсаты

GitHub Actions арқылы тексеру мен жариялауды сипаттау, сақталған workflow деректерінен DORA көрсеткіштерін есептеу және CI №32 инцидентін осы есептен бөлек көрсету.

## Қолданылған құралдар мен технологиялар

- CI v2.1: `.github/workflows/ci.yml`
- Ubuntu 24.04, Python 3.11, Node.js 22
- GitHub Pages deployment
- Тарихи есеп: `devops/workflow-runs.json`, `devops/dora-results.json`, `devops/calculate_metrics.py`
- 07.12.2026 қайта есеп: GitHub REST API, 67 жазба

## Жұмыстың орындалу барысы

Алғашқы CI 25.11.2026 құрылды. HTML void элементтерінің стилінен бір CI сәтсіз болды. Түзету commit `a1dc593`. Бұл қате өндірістік тоқтау деп аталмаған.

25–26.11.2026 терезесінде 57 workflow жазбасы өңделді. Сол есеп сақталған: CI 28, сәтті 27, сәтсіз 1, success rate 27 / 28 × 100 = 96,43%. Сәтті deployment 18, тоқтатылған 11. Орташа CI 13,89 секунд, медиана 12 секунд. Lead Time медианасы 43,5 секунд, орташа 50,61 секунд. Deployment Frequency сол екі күнге 18 / 2 = 9.

07.12.2026 API `total_count` 67 қайтарды. Барлық 67 жазба қаралды. CI workflow 33 рет, оның 30-ы success, 3-еуі failure: №1, №31 және №32. Pages 34 рет: 23 success, 11 cancelled, 0 failure.

Pipeline №33, CI v2.1, commit `44ff0e5`: 21:43:00–21:44:02 UTC, 62 секунд, success. Pytest қадамы 21:43:41–21:43:55 UTC success. Deployment №34: 21:43:00–21:43:39 UTC, 39 секунд, success.

Pages CI нәтижесіне байланбаған. CI №32 failure болғанда сол commit-тің Pages deployment-і success болды.

## Практикалық нәтижелер

CI v2.1 lint және 94 pytest-ті қамтиды. Сапа қақпасы: lint сәтсіз болса, тест басталмайды.

Change Failure Rate және Failed Deployment Recovery Time үшін өндірістік инцидент журналы жеткіліксіз. 11 cancelled deployment инцидент деп есептелмеген. CI қатесі де Pages тоқтауына теңестірілмеген.

ЖИ backend DORA есебіне кірмейді. Ол жергілікті ортада жұмыс істейді. DORA статикалық жариялауға қатысты.

## Кестелер, диаграммалар және есептеулер

Толық кезең, 25.11.2026 14:03:26 UTC — 07.12.2026 21:43:00 UTC. Күнтізбелік күндер, қоса алғанда: 13.

| Көрсеткіш | Есеп | Нәтиже |
|---|---|---:|
| CI Success Rate | 30 / 33 × 100 | 90,91% |
| Сәтті жариялау жиілігі | 23 / 13 | 1,77 күніне |
| Орташа сәтті CI | 30 іске қосу | 15,70 сек |
| Медианалық сәтті CI | — | 13 сек |
| Орташа сәтті Pages | 23 іске қосу | 42,26 сек |
| Lead Time орташа | 23 сәтті Pages | 140,39 сек |
| Lead Time медиана | сол таңдама | 44 сек |
| Lead Time ең кіші / ең үлкен | — | 36 / 1565 сек |

95% CI SLO толық кезеңде орындалмады. Екі күндік 96,43% тарихи терезе болып қалады.

Lead Time әдісі: workflow `updated_at` минус commit уақыты. Ең үлкен 1565 секунд ортаны көтереді, сондықтан медиана 44 секунд бөлек берілді.

## GitHub және дәлелдемелер

- Actions: https://github.com/raykhanur/QadamAcademy/actions
- Pipeline №32: https://github.com/raykhanur/QadamAcademy/actions/runs/47914873307
- Pipeline №33: https://github.com/raykhanur/QadamAcademy/actions/runs/47926006879
- Deployment №34: https://github.com/raykhanur/QadamAcademy/actions/runs/47926006024
- `docs/dora-metrics.md`
- `docs/postmortem.md`
- Commit `d09e5a0` алғашқы DORA есебі, commit `44ff0e5` CI түзетуі

## Қорытынды

CI/CD жұмыс істейді және соңғы pipeline сәтті. Толық тарихтағы success rate 90,91%, себебі үш CI failure бар. DORA жариялау жиілігі мен lead time қайта есептелді. Өндірістік өзгеріс сәтсіздігінің үлесі әлі дерексіз қалды.
