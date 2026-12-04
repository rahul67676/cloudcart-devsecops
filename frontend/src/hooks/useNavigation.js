import { useState } from 'react'

const validPages = [
  'home',
  'products',
  'orders',
  'cart',
]

function useNavigation() {
  const [currentPage, setCurrentPage] = useState('home')

  function navigate(page) {
    if (!validPages.includes(page)) {
      console.warn(`Invalid navigation page: ${page}`)
      return
    }

    setCurrentPage(page)
  }

  return {
    currentPage,
    navigate,
  }
}

export default useNavigation