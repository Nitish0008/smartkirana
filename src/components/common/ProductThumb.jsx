import beveragesImg from '../../img/categories/beverages.jpg'
import electronicsImg from '../../img/categories/electronics.jpg'
import generalImg from '../../img/categories/general.jpg'
import groceriesImg from '../../img/categories/groceries.jpg'
import hardwareImg from '../../img/categories/hardware.jpg'
import oilImg from '../../img/categories/oil.jpg'
import personalCareImg from '../../img/categories/personal-care.jpg'
import stationeryImg from '../../img/categories/stationery.jpg'

const CATEGORY_IMAGES = {
  'Groceries & Staples': groceriesImg,
  'Essentials & Oil': oilImg,
  'Beverages & Snacks': beveragesImg,
  'Personal Care': personalCareImg,
  'Electronics & Accessories': electronicsImg,
  'Stationery & Books': stationeryImg,
  'Hardware & Tools': hardwareImg,
  'General Retail': generalImg,
}

const CATEGORY_STYLES = {
  'Groceries & Staples': { icon: 'fa-solid fa-wheat-awn', className: 'bg-[#fef6e7] text-[#b45309]' },
  'Essentials & Oil': { icon: 'fa-solid fa-bottle-droplet', className: 'bg-[#fff8df] text-[#ca8a04]' },
  'Beverages & Snacks': { icon: 'fa-solid fa-mug-hot', className: 'bg-[#fdf2f8] text-[#be185d]' },
  'Personal Care': { icon: 'fa-solid fa-pump-soap', className: 'bg-[#eff6ff] text-[#2563eb]' },
  'Electronics & Accessories': { icon: 'fa-solid fa-plug', className: 'bg-[#f5f3ff] text-[#7c3aed]' },
  'Clothing & Apparel': { icon: 'fa-solid fa-shirt', className: 'bg-[#fce7f3] text-[#db2777]' },
  'Household & Cleaning': { icon: 'fa-solid fa-spray-can-sparkles', className: 'bg-[#ecfeff] text-[#0891b2]' },
  'Stationery & Books': { icon: 'fa-solid fa-book', className: 'bg-[#fef3c7] text-[#d97706]' },
  'Health & Wellness': { icon: 'fa-solid fa-heart-pulse', className: 'bg-[#fee2e2] text-[#dc2626]' },
  'Hardware & Tools': { icon: 'fa-solid fa-screwdriver-wrench', className: 'bg-[#f1f5f9] text-[#475569]' },
}

export function ProductThumb({ item, size = 'md' }) {
  const sizeClass =
    size === 'sm' ? 'h-11 w-11 rounded-xl text-base' : 'h-14 w-14 rounded-2xl text-xl'

  const categoryImg = item?.image || CATEGORY_IMAGES[item?.category]

  if (categoryImg) {
    return (
      <img
        src={categoryImg}
        alt={item?.category || item?.name || 'Product'}
        className={`${sizeClass} shrink-0 border border-black/5 bg-slate-50 object-cover shadow-[0_2px_8px_rgba(15,23,42,0.06)]`}
      />
    )
  }

  const style = CATEGORY_STYLES[item?.category] || {
    icon: 'fa-solid fa-box-open',
    className: 'bg-[#ebf7ed] text-[#0e7a28]',
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center border border-black/5 ${style.className}`}
      aria-hidden="true"
    >
      <i className={style.icon} />
    </div>
  )
}
