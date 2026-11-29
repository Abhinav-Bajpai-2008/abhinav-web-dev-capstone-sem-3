import { getTiffinTiers, WEEK_DAYS } from '../data/spideyDabbaData'
import { formatCurrency } from '../utils/http'

const mealSlotLabels = { lunch: 'Lunch', dinner: 'Dinner', both: 'Lunch + dinner' }

export default function PlanCard({ plan, onSubscribe, busy = false }) {
  const tiers = getTiffinTiers(plan, WEEK_DAYS[0])

  return (
    <article className="plan-card">
      <div className="plan-card-top">
        <span className={`diet-badge ${plan.dietType === 'veg' ? 'diet-veg' : 'diet-nonveg'}`}>
          <span aria-hidden="true">{plan.dietType === 'veg' ? '●' : '◆'}</span>
          {plan.dietType === 'veg' ? 'VEG' : 'NON-VEG'}
        </span>
        <span className="meal-slot">{mealSlotLabels[plan.mealSlot] || plan.mealSlot}</span>
      </div>
      {plan.isSample && <span className="sample-plan-label">SAMPLE MENU PREVIEW</span>}
      <h3>{plan.title}</h3>
      <p className="plan-cook">Home-cooked by {plan.cookId?.name || 'your local cook'}</p>
      <div className="price-line">
        <strong>{formatCurrency(plan.pricePerMeal)}</strong>
        <span>/ meal</span>
      </div>
      <div className="plan-tags">
        {plan.spiceLevel && <span>{plan.spiceLevel}</span>}
        {(plan.tags || []).slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}
      </div>
      <details className="tier-preview">
        <summary>Inside the 3-tier dabba</summary>
        <ol>
          {tiers.map((tier) => (
            <li key={tier.tier}>
              <span>Tier {tier.tier}</span>
              <strong>{tier.items.join(' · ')}</strong>
            </li>
          ))}
        </ol>
      </details>
      <details className="menu-preview">
        <summary className="eyebrow">MONDAY–SUNDAY MENU</summary>
        <ul>
          {WEEK_DAYS.map((day) => {
            const menu = plan.weeklyMenu?.[day]
            const dishes = Array.isArray(menu) ? menu : []
            return (
              <li key={day}>
                <span>{day.slice(0, 3).toUpperCase()}</span>
                <span>{dishes.length ? dishes.join(', ') : 'Menu to be announced'}</span>
              </li>
            )
          })}
        </ul>
      </details>
      <button className="button button-full" type="button" onClick={() => onSubscribe(plan)} disabled={busy}>
        {busy ? 'Adding…' : 'Subscribe to this tiffin'}
      </button>
    </article>
  )
}
