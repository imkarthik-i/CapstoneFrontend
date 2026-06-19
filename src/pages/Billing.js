import React, { useState } from 'react';
import { Container, Form, Button, Card, Alert, Row, Col, Table } from 'react-bootstrap';
import { paymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const Billing = () => {
  const { isAdmin } = useAuth();
  const [billingId, setBillingId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paymentResult, setPaymentResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const handlePayment = async (e) => {
    e.preventDefault();
    setError('');
    setPaymentResult(null);
    setLoading(true);
    try {
      const response = await paymentAPI.pay(billingId, paymentMethod);
      setPaymentResult(response.data);
      setBillingId('');
      setPaymentMethod('CASH');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-0">Process Payment</h2>
        <p className="text-muted mb-0">Process payment for a billing record (Admin only)</p>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      <Row>
        <Col md={6}>
          <Card className="mb-4 shadow-sm">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">Process Payment</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handlePayment}>
                <Form.Group className="mb-3">
                  <Form.Label>Billing ID</Form.Label>
                  <Form.Control
                    type="number"
                    value={billingId}
                    onChange={(e) => setBillingId(e.target.value)}
                    placeholder="Enter billing ID"
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Payment Method</Form.Label>
                  <Form.Select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">Card</option>
                  </Form.Select>
                </Form.Group>
                <Button variant="success" type="submit" disabled={loading}>
                  {loading ? 'Processing...' : 'Process Payment'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          {paymentResult && (
            <Card className="shadow-sm">
              <Card.Header className="bg-success text-white">
                <h5 className="mb-0">Payment Details</h5>
              </Card.Header>
              <Card.Body>
                <Table borderless>
                  <tbody>
                    <tr>
                      <td><strong>Payment ID:</strong></td>
                      <td>{paymentResult.paymentId}</td>
                    </tr>
                    <tr>
                      <td><strong>Amount:</strong></td>
                      <td>₹{paymentResult.amount}</td>
                    </tr>
                    <tr>
                      <td><strong>Payment Method:</strong></td>
                      <td>{paymentResult.paymentMethod}</td>
                    </tr>
                    <tr>
                      <td><strong>Status:</strong></td>
                      <td>
                        <span className={`badge bg-${paymentResult.status === 'SUCCESS' ? 'success' : 'danger'}`}>
                          {paymentResult.status}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Payment Time:</strong></td>
                      <td>{paymentResult.paymentTime ? new Date(paymentResult.paymentTime).toLocaleString() : '-'}</td>
                    </tr>
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Billing;
