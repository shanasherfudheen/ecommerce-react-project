import axios from 'axios'
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router'
import { Header } from '../components/Header'
import './TrackingPage.css'
import dayjs from 'dayjs'

export function TrackingPage({cart}) {
  const [order, setOrder] = useState(null)
  const { orderId, productId } = useParams()
  console.log(order)

  useEffect(() => {
    const fetchTrackingData = async () => {
      const response = await axios.get(`/api/orders/${orderId}?expand=products`)
      setOrder(response.data)
    }

    fetchTrackingData()
  }, [orderId])

  if(!order) {
    return null
  }

  const trackingOrderProduct = order.products.find((orderProduct) => {
    return orderProduct.productId === productId
  })

  console.log(trackingOrderProduct)

  const totalDeliveryTimeMs = trackingOrderProduct.estimatedDeliveryTimeMs - order.orderTimeMs
  const timePassedMs = dayjs().valueOf() - order.orderTimeMs
  let deliveryPercent = (timePassedMs / totalDeliveryTimeMs) * 100

  if(deliveryPercent > 100) {
    deliveryPercent = 100
  }

  let isPreparing = deliveryPercent < 33
  let isShipped = deliveryPercent >= 33 && deliveryPercent < 100
  let isDelivered = deliveryPercent === 100

    return(
        <>
        <link rel="icon" type="image/svg+xml" href="tracking-favicon.png" />
        <title>Tracking</title>

        <Header cart={cart} />

    <div className="tracking-page">
      <div className="order-tracking">
        <Link className="back-to-orders-link link-primary" to="/orders">
          View all orders
        </Link>

        <div className="delivery-date">{deliveryPercent >= 100 && `Delivered on`} {dayjs(trackingOrderProduct.estimatedDeliveryTimeMs).format("MMMM D")}</div>

        <div className="product-info">
          {trackingOrderProduct.product.name}
        </div>

        <div className="product-info">Quantity: {trackingOrderProduct.quantity}</div>

        <img
          className="product-image"
          src={trackingOrderProduct.product.image}
        />

        <div className="progress-labels-container">
          <div className={`progress-label ${isPreparing && 'current-status'}`}>Preparing</div>
          <div className={`progress-label ${isShipped && 'current-status'}`}>Shipped</div>
          <div className={`progress-label ${isDelivered && 'current-status'}`}>Delivered</div>
        </div>

        <div className="progress-bar-container">
          <div className="progress-bar" style={{width: `${deliveryPercent}%`}}></div>
        </div>
      </div>
    </div>
        </>
    )
}