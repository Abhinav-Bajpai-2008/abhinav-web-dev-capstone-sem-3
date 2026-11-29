import './DeliveryBurstBadge.css'

export default function DeliveryBurstBadge() {
  return (
    <span className="delivery-burst" role="status" aria-label="Delivery completed">
      <span className="delivery-burst-web" />
      <span className="delivery-burst-tiffin" aria-hidden="true">
        <span className="burst-tier burst-tier-top" />
        <span className="burst-tier" />
        <span className="burst-tier burst-tier-bottom" />
        <span className="burst-check">✓</span>
      </span>
      <span className="burst-spark spark-one" />
      <span className="burst-spark spark-two" />
      <span className="burst-spark spark-three" />
    </span>
  )
}
