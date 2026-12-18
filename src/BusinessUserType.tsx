import { PanelRadioList, PanelSegmented } from '@prototype-tools/panel/PanelPages'
import { nextHolder, team, type Viewer } from './business'

export type BusinessPicker = { viewer: Viewer; choose: (viewer: Viewer) => void; dataset: string }

export function BusinessUserType({ viewer, choose, dataset }: BusinessPicker) {
  const role = viewer === 'admin' ? 'admin' : 'cardholder'
  return (
    <section className="bs-pages__sections" aria-label="Business role">
      <h3 className="bs-pages__section-heading">Business role</h3>
      <PanelSegmented name="business-role" value={role}
        segments={[{ value: 'admin', label: 'Admin' }, { value: 'cardholder', label: 'Cardholder' }]}
        onChange={value => choose(value === 'admin' ? 'admin' : nextHolder(dataset))} />
      {viewer !== 'admin' && <PanelRadioList name="cardholder" value={viewer}
        options={team.map(({ id, name }) => ({ value: id, label: name }))}
        onChange={id => {
          const member = team.find(candidate => candidate.id === id)
          if (member) choose(member.id)
        }} />}
    </section>
  )
}
