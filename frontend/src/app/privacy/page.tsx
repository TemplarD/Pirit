import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { buildMetadata, SITE_NAME } from '@/lib/seo'
import { COMPANY } from '@/lib/contacts'

export const metadata: Metadata = buildMetadata({
  title: `Политика конфиденциальности | ${SITE_NAME}`,
  description:
    'Как ГриндерМастер обрабатывает и защищает персональные данные, которые вы оставляете в формах на сайте.',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      <main className="pt-16">
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Политика конфиденциальности
          </h1>

          <div className="space-y-6 text-gray-700 dark:text-gray-300 leading-relaxed">
            <p>
              Настоящая политика описывает, какие персональные данные собирает сайт «ГриндерМастер»,
              зачем они нужны и как защищаются. Отправляя форму на сайте, вы соглашаетесь с этой политикой.
            </p>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Какие данные мы собираем</h2>
              <p>
                Только то, что вы указываете сами: имя, телефон, адрес электронной почты и текст сообщения.
                Дополнительно сервер может сохранять технические данные запроса (IP-адрес, тип браузера)
                для защиты от спама и разбора инцидентов.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Зачем они нужны</h2>
              <p>
                Чтобы связаться с вами по заявке, подготовить коммерческое предложение и выполнить работы
                или поставку. Мы не используем данные для рассылок без вашего согласия и не передаём их
                третьим лицам, кроме случаев, предусмотренных законом.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Сроки и защита</h2>
              <p>
                Заявки хранятся до завершения работы с обращением и далее в течение срока, установленного
                законодательством. Доступ к ним есть только у сотрудников, обрабатывающих заявки.
                Передача данных с сайта идёт по защищённому соединению.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Ваши права</h2>
              <p>
                Вы можете запросить сведения об обработке ваших данных, их уточнение или удаление.
                Для этого напишите на{' '}
                <a href={COMPANY.emailHref} className="text-primary-600 underline">
                  {COMPANY.email}
                </a>
                {' '}или позвоните по телефону, указанному в разделе «Контакты».
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
