import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Card, Row, Col, Badge } from 'react-bootstrap';
import { parkingSlotAPI, parkingLotAPI } from '../services/api';

const AvailabilitySearch = () => {
  const [lots, setLots] = useState([]);
  const [allSlots, setAllSlots] = useState([]);
  const [filteredSlots, setFilteredSlots] = useState([]);
  const [filters, setFilters] = useState({
    lotId: '',
    slotType: '',
    floorNumber: '',
    status: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [lotsRes, slotsRes] = await Promise.all([
        parkingLotAPI.getAll(),
        parkingSlotAPI.getAll()
      ]);
      setLots(lotsRes.data);
      setAllSlots(slotsRes.data);
      setFilteredSlots(slotsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const applyFilters = () => {
    let result = [...allSlots];

    if (filters.lotId) {
      result = result.filter(slot => slot.lotId === parseInt(filters.lotId));
    }
    if (filters.slotType) {
      result = result.filter(slot => slot.slotType === filters.slotType);
    }
    if (filters.floorNumber) {
      result = result.filter(slot => slot.floorNumber === parseInt(filters.floorNumber));
    }
    if (filters.status) {
      result = result.filter(slot => slot.status === filters.status);
    }

    setFilteredSlots(result);
  };

  const clearFilters = () => {
    setFilters({
      lotId: '',
      slotType: '',
      floorNumber: '',
      status: ''
    });
    setFilteredSlots(allSlots);
  };

  const getStatusBadge = (status) => {
    const variants = {
      AVAILABLE: 'success',
      RESERVED: 'warning',
      OCCUPIED: 'danger'
    };
    return variants[status] || 'secondary';
  };

  const availableCount = filteredSlots.filter(s => s.status === 'AVAILABLE').length;
  const reservedCount = filteredSlots.filter(s => s.status === 'RESERVED').length;
  const occupiedCount = filteredSlots.filter(s => s.status === 'OCCUPIED').length;

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Availability Search</h2>
      
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Parking Lot</Form.Label>
                <Form.Select
                  name="lotId"
                  value={filters.lotId}
                  onChange={handleFilterChange}
                >
                  <option value="">All Lots</option>
                  {lots.map((lot) => (
                    <option key={lot.lotId} value={lot.lotId}>
                      {lot.lotName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Slot Type</Form.Label>
                <Form.Select
                  name="slotType"
                  value={filters.slotType}
                  onChange={handleFilterChange}
                >
                  <option value="">All Types</option>
                  <option value="CAR">Car</option>
                  <option value="BIKE">Bike</option>
                  <option value="EV">EV</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group className="mb-3">
                <Form.Label>Floor</Form.Label>
                <Form.Control
                  type="number"
                  name="floorNumber"
                  value={filters.floorNumber}
                  onChange={handleFilterChange}
                  min="1"
                  placeholder="All"
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="">All Status</option>
                  <option value="AVAILABLE">Available</option>
                  <option value="RESERVED">Reserved</option>
                  <option value="OCCUPIED">Occupied</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2} className="d-flex align-items-end">
              <Button variant="primary" onClick={applyFilters} className="me-2">
                Search
              </Button>
              <Button variant="secondary" onClick={clearFilters}>
                Clear
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center bg-success text-white">
            <Card.Body>
              <h3>{availableCount}</h3>
              <p className="mb-0">Available Slots</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center bg-warning text-dark">
            <Card.Body>
              <h3>{reservedCount}</h3>
              <p className="mb-0">Reserved Slots</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center bg-danger text-white">
            <Card.Body>
              <h3>{occupiedCount}</h3>
              <p className="mb-0">Occupied Slots</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <h5 className="mb-0">Search Results ({filteredSlots.length} slots)</h5>
        </Card.Header>
        <Card.Body>
          {filteredSlots.length === 0 ? (
            <p className="text-muted text-center">No slots found matching your criteria</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>Slot Number</th>
                    <th>Type</th>
                    <th>Floor</th>
                    <th>Status</th>
                    <th>Lot ID</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSlots.map((slot) => (
                    <tr key={slot.slotId}>
                      <td>{slot.slotNumber}</td>
                      <td>{slot.slotType}</td>
                      <td>{slot.floorNumber}</td>
                      <td>
                        <Badge bg={getStatusBadge(slot.status)}>
                          {slot.status}
                        </Badge>
                      </td>
                      <td>{slot.lotId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default AvailabilitySearch;