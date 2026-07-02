import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Button, Table, Spinner, Alert, Badge } from 'react-bootstrap'
import axios from 'axios'
import { formatPriceRange } from '../utils/format'

const BASE_URL = 'http://localhost:3001'

export default function CategoryDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [category, setCategory] = useState(null)
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [categoryRes, restaurantRes] = await Promise.all([
          axios.get(`${BASE_URL}/categories`),
          axios.get(`${BASE_URL}/restaurants`)
        ])

        const foundCategory = categoryRes.data.find(
          (c) => String(c.id) === String(id)
        )

        if (!foundCategory) {
          setError('Category not found.')
          return
        }

        setCategory(foundCategory)

        const filteredRestaurants = restaurantRes.data.filter(
          (r) => String(r.categoryId) === String(id)
        )

        setRestaurants(filteredRestaurants)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id])

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="danger">
        {error}
      </Alert>
    )
  }

  return (
    <div>
      <Button
        variant="secondary"
        className="mb-3"
        onClick={() => navigate('/categories')}
      >
        ← Back to Categories
      </Button>

      <Card className="mb-3">
        <Card.Body>
          <h4>
            <Badge bg="primary">
              {category.name}
            </Badge>
          </h4>

          <p className="mt-3">
            Total Restaurants: <strong>{restaurants.length}</strong>
          </p>
        </Card.Body>
      </Card>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Owner</th>
            <th>Address</th>
            <th>Price Range</th>
          </tr>
        </thead>

        <tbody>
          {restaurants.map((restaurant, index) => (
            <tr key={restaurant.id}>
              <td>{index + 1}</td>
              <td>{restaurant.name}</td>
              <td>{restaurant.owner}</td>
              <td>{restaurant.address}</td>
              <td>
                {formatPriceRange(
                  restaurant.priceMin,
                  restaurant.priceMax
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}