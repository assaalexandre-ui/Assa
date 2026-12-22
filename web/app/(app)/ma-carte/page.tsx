import { CarteQR } from './CarteQR';
import { maCarte } from './actions';

export default async function MaCarte() {
  const carte = await maCarte();
  return (
    <>
      <div className="head"><div><div className="crumb">EMCV</div><h1>Ma carte</h1><p className="lead">Votre carte de membre, à présenter à l&apos;accueil le jour du culte.</p></div></div>
      {carte ? <CarteQR initiale={carte} /> : <section className="panel"><div className="body"><p className="muted">Votre compte n&apos;est relié à aucune fiche de fidèle. Adressez-vous à l&apos;église.</p></div></section>}
    </>
  );
}
