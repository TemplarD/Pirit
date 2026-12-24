import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import GrinderConstructor2D from '@/components/3d/GrinderConstructor2D'

export default function ConstructorPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col">
      <Header />
      <main className="pt-16 flex-1 flex flex-col">
        <h1 className="sr-only">Конструктор гриндеров — соберите свой гриндер онлайн</h1>
        <GrinderConstructor2D />
      </main>
      <Footer />
    </div>
  )
}
