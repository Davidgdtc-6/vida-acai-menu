import { brand } from '../data/brand'
import { assetUrl } from '../lib/assets'
import { FlowerMark } from './FlowerMark'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__flower" aria-hidden="true">
        <img src={assetUrl('images/flower-blue.png')} alt="" />
      </div>
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <img
            className="site-footer__logo"
            src={assetUrl('images/logo-vida-white.png')}
            width={1007}
            height={560}
            alt="Vida Açaí Bar"
          />
          <p className="site-footer__slogan">
            <FlowerMark variant="blue" size={14} />
            {brand.slogan}
          </p>
          <p className="site-footer__handle">{brand.handle}</p>
        </div>
        <div className="site-footer__notes">
          <p>{brand.taxNote}</p>
          <p>Menú digital · Vida Açaí Bar</p>
        </div>
      </div>
    </footer>
  )
}
