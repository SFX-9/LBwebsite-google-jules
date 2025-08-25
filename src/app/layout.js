import '@/styles/globals.css'
import Layout from '@/components/Layout'
import { OrderProvider } from '@/context/OrderContext'

export const metadata = {
  title: 'Libero E-commerce',
  description: 'The future of online shopping.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <OrderProvider>
          <Layout>{children}</Layout>
        </OrderProvider>
      </body>
    </html>
  )
}
