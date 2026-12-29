import { A } from './asset.js'

export const Hero = () => (
  <div className="scene" role="img" aria-label="Sivajothi truck loaded with corrugated boxes">
    <i className="sky-clouds" /><i className="hills" />
    <i className="tarmac" style={{ backgroundImage: `url(${A('photos/road.jpeg')})` }} />
    <div className="rig"><div className="bob">
      <img src={A('truck.png')} alt="" />
      <img className="hub one" src={A('hub-0.png')} alt="" /><img className="hub two" src={A('hub-1.png')} alt="" />
    </div></div>
  </div>
)
