import React, { useEffect, useState } from "react";
import {
  AppBar, Toolbar, Typography, Container, Grid, Paper, Button, Box, List, ListItem, ListItemText, TextField, Divider, Drawer, ListItemIcon, Chip, Fab, useMediaQuery, IconButton
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Restaurant from '@mui/icons-material/Restaurant';
import Add from '@mui/icons-material/Add';
import ListAlt from '@mui/icons-material/ListAlt';
import Payment from '@mui/icons-material/Payment';
import Summarize from '@mui/icons-material/Summarize';
import CheckCircle from '@mui/icons-material/CheckCircle';
import HourglassEmpty from '@mui/icons-material/HourglassEmpty';
import Settings from '@mui/icons-material/Settings';
import Logout from '@mui/icons-material/Logout';
import Login from '@mui/icons-material/Login';
import { useTheme } from '@mui/material/styles';
import apiService from './api';
import './App.css';
import ListItemButton from '@mui/material/ListItemButton';
import Autocomplete from '@mui/material/Autocomplete';
import WaiterDashboard from './WaiterDashboard';


function App() {
  // State for backend data
  const USD_TO_INR = 83; // Example conversion rate
  const formatINR = (usd) => `₹${(usd * USD_TO_INR).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  const [orders, setOrders] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({ total_orders: 0, total_sales: 0, pending_payments: 0 });
  const [newOrder, setNewOrder] = useState({ table_number: '', items: '', total_amount: '', customer_name: '', notes: '' });
  const [paymentData, setPaymentData] = useState({ table_number: '', amount: '', payment_method: 'Cash' });
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [billSummary, setBillSummary] = useState(null);
  const [role, setRole] = useState('cashier');
  const [waiterAccounts, setWaiterAccounts] = useState([{ username: 'waiter', password: '4321' }]);

  const sidebarTabs = [
    { label: "Home", value: "home" },
    { label: "Orders", value: "orders" },
    { label: "Add Order", value: "addOrder" },
    { label: "Payments", value: "payments" },
    { label: "Summary", value: "summary" },
    { label: "Settings", value: "settings" },
  ];

  // Fetch orders and stats from backend
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const ordersData = await apiService.getOrders();
        setOrders(ordersData);
        const stats = await apiService.getDashboardStats();
        setDashboardStats(stats);
      } catch (error) {
        setSnackbar({ open: true, message: 'Failed to connect to backend API.', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Add new order via backend
  const handleAddOrder = async (e) => {
    e.preventDefault();
    if (newOrder.table_number && newOrder.items && newOrder.total_amount) {
      try {
        await apiService.createOrder({
          table_number: newOrder.table_number,
          items: newOrder.items,
          total_amount: parseFloat(newOrder.total_amount),
          customer_name: newOrder.customer_name,
          notes: newOrder.notes
        });
        setSnackbar({ open: true, message: 'Order added!', severity: 'success' });
        setNewOrder({ table_number: '', items: '', total_amount: '', customer_name: '', notes: '' });
        const ordersData = await apiService.getOrders();
        setOrders(ordersData);
      } catch (error) {
        setSnackbar({ open: true, message: 'Failed to add order.', severity: 'error' });
      }
    } else {
      setSnackbar({ open: true, message: 'Fill all fields.', severity: 'warning' });
    }
  };

  // Process payment via backend
  const handlePayment = async (e) => {
    e.preventDefault();
    const order = orders.find(o => o.table_number === paymentData.table_number);
    if (order && paymentData.amount) {
      try {
        await apiService.createPayment({
          order_id: order.id,
          amount: parseFloat(paymentData.amount),
          payment_method: paymentData.payment_method
        });
        setSnackbar({ open: true, message: 'Payment processed!', severity: 'success' });
        setPaymentData({ table_number: '', amount: '', payment_method: 'Cash' });
        const ordersData = await apiService.getOrders();
        setOrders(ordersData);
        // Create bill summary for printout
        setBillSummary({
          table_number: order.table_number,
          items: order.items,
          total_amount: paymentData.amount, // ensure this is a number
          payment_method: paymentData.payment_method,
          customer_name: order.customer_name,
          status: 'Paid',
          time: order.order_time
        });
      } catch (error) {
        setSnackbar({ open: true, message: 'Failed to process payment.', severity: 'error' });
      }
    } else {
      setSnackbar({ open: true, message: 'Select a valid table and enter amount.', severity: 'warning' });
    }
  };

  // Clear table record after billing
  const handleCloseBill = () => {
    if (billSummary) {
      const order = orders.find(o => o.table_number === billSummary.table_number);
      if (order) {
        apiService.deleteOrder(order.id).then(() => {
          setOrders(orders.filter(o => o.id !== order.id));
        });
      }
    }
    setBillSummary(null);
  };

  // Dummy login/logout handlers
  const handleLogout = () => {
    setIsLoggedIn(false);
    setShowLogin(true);
    setActiveTab('home');
  };
  const handleLogin = () => {
    setIsLoggedIn(true);
    setShowLogin(false);
    setActiveTab('home');
  };

  // Dummy login handler for cashier and waiter
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (role === 'cashier' && loginForm.username === 'cashier' && loginForm.password === '1234') {
      setIsLoggedIn(true);
      setShowLogin(false);
      setActiveTab('home');
      setLoginError('');
    } else if (role === 'waiter') {
      const found = waiterAccounts.find(acc => acc.username === loginForm.username && acc.password === loginForm.password);
      if (found) {
        setIsLoggedIn(true);
        setShowLogin(false);
        setActiveTab('waiter');
        setLoginError('');
      } else {
        setLoginError('Invalid waiter credentials');
      }
    } else {
      setLoginError('Invalid username or password');
    }
  };

  // Registration for waiter
  const handleWaiterRegister = (e) => {
    e.preventDefault();
    if (loginForm.username && loginForm.password) {
      setWaiterAccounts([...waiterAccounts, { username: loginForm.username, password: loginForm.password }]);
      setLoginError('Waiter account created! You can now log in.');
    } else {
      setLoginError('Enter username and password');
    }
  };

  // Main render
  if (!isLoggedIn) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', bgcolor: '#e3f2fd' }}>
        <Paper elevation={6} sx={{ p: { xs: 2, sm: 6 }, borderRadius: 4, textAlign: 'center', maxWidth: 350 }}>
          <Login color="primary" sx={{ fontSize: 48, mb: 2 }} />
          <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
            Log In
          </Typography>
          <Box sx={{ mb: 2 }}>
            <Button variant={role === 'cashier' ? 'contained' : 'outlined'} onClick={() => setRole('cashier')} sx={{ mr: 1 }}>Cashier</Button>
            <Button variant={role === 'waiter' ? 'contained' : 'outlined'} onClick={() => setRole('waiter')}>Waiter</Button>
          </Box>
          <Box component="form" onSubmit={handleLoginSubmit} sx={{ mt: 2 }}>
            <TextField
              label="Username"
              variant="outlined"
              fullWidth
              margin="normal"
              value={loginForm.username}
              onChange={e => setLoginForm({ ...loginForm, username: e.target.value })}
            />
            <TextField
              label="Password"
              type="password"
              variant="outlined"
              fullWidth
              margin="normal"
              value={loginForm.password}
              onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
            />
            {loginError && (
              <Typography color={loginError.includes('created') ? 'success.main' : 'error'} sx={{ mt: 1 }}>{loginError}</Typography>
            )}
            <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2, fontWeight: 600 }}>
              Log In
            </Button>
          </Box>
          {role === 'waiter' && (
            <Box component="form" onSubmit={handleWaiterRegister} sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>Create new waiter account:</Typography>
              <TextField
                label="Username"
                variant="outlined"
                fullWidth
                margin="normal"
                value={loginForm.username}
                onChange={e => setLoginForm({ ...loginForm, username: e.target.value })}
              />
              <TextField
                label="Password"
                type="password"
                variant="outlined"
                fullWidth
                margin="normal"
                value={loginForm.password}
                onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
              />
              <Button type="submit" variant="outlined" color="secondary" fullWidth sx={{ mt: 1 }}>
                Register Waiter
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    );
  }

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}><span>Loading...</span></Box>;
  }
  if (activeTab === 'waiter') {
    return <WaiterDashboard />;
  }
  return (
    <Box sx={{ flexGrow: 1, bgcolor: '#f5f5f5', minHeight: '100vh' }}>
      {/* AppBar with menu for mobile */}
      <AppBar position="fixed" color="primary" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Restaurant sx={{ mr: 1 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Cashier Dashboard
          </Typography>
          <IconButton color="inherit" onClick={() => setActiveTab('settings')}>
            <Settings />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? drawerOpen : true}
        onClose={() => setDrawerOpen(false)}
        sx={{
          width: 220,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 220,
            boxSizing: 'border-box',
            bgcolor: '#1976d2',
            color: '#fff',
          },
          display: { xs: 'block', sm: 'block' },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {sidebarTabs.map((tab) => (
              <ListItemButton
                key={tab.value}
                selected={activeTab === tab.value}
                onClick={() => setActiveTab(tab.value)}
                sx={{
                  bgcolor: activeTab === tab.value ? "#424242" : "inherit",
                  color: activeTab === tab.value ? "#fff" : "#bdbdbd",
                  borderRadius: 1,
                  mb: 1,
                  mx: 1,
                  '&:hover': { bgcolor: "#616161" },
                }}
              >
                <ListItemText primary={tab.label} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ ml: { sm: 28, xs: 0 }, pt: 10, px: 2, transition: 'margin 0.3s' }}>
        <>
          <Container maxWidth="md">
            <Grid container spacing={3}>
              {activeTab === "home" && (
                <Grid item xs={12}>
                  <Paper elevation={6} sx={{ p: { xs: 2, sm: 6 }, borderRadius: 4, textAlign: 'center', bgcolor: '#e3f2fd', mb: 4 }}>
                    <Restaurant color="primary" sx={{ fontSize: 60, mb: 2 }} />
                    <Typography variant="h3" fontWeight={700} color="primary" gutterBottom>
                      Welcome to Smart Restaurant Cashier
                    </Typography>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
                      Manage orders, payments, and sales with a modern, mobile-friendly dashboard.
                    </Typography>
                    <Button variant="contained" color="primary" size="large" sx={{ px: 5, py: 1.5, fontWeight: 600 }} onClick={() => setActiveTab('orders')}>
                      Get Started
                    </Button>
                    <Divider sx={{ my: 4 }} />
                    <Grid container spacing={2} justifyContent="center">
                      <Grid item xs={12} sm={4}>
                        <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
                          <ListAlt color="primary" sx={{ fontSize: 32 }} />
                          <Typography fontWeight={600} sx={{ mt: 1 }}>Order Management</Typography>
                          <Typography variant="body2" color="text.secondary">Track and manage all restaurant orders in real time.</Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
                          <Payment color="primary" sx={{ fontSize: 32 }} />
                          <Typography fontWeight={600} sx={{ mt: 1 }}>Easy Payments</Typography>
                          <Typography variant="body2" color="text.secondary">Process payments quickly and securely for every order.</Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
                          <Summarize color="primary" sx={{ fontSize: 32 }} />
                          <Typography fontWeight={600} sx={{ mt: 1 }}>Sales Summary</Typography>
                          <Typography variant="body2" color="text.secondary">View sales stats and pending payments at a glance.</Typography>
                        </Paper>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              )}
              {activeTab === "orders" && (
                <Grid item xs={12} md={7}>
                  <Paper elevation={4} sx={{ p: 2, borderRadius: 3 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <ListAlt color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6" fontWeight={600}>Order List</Typography>
                    </Box>
                    <Grid container spacing={2}>
                      {orders.map(order => (
                        <Grid item xs={12} key={order.id}>
                          <Paper elevation={2} sx={{ p: 2, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#f0f4ff' }}>
                            <Box>
                              <Typography fontWeight={600}>Table {order.table_number || order.table}</Typography>
                              <Typography variant="body2" color="text.secondary">{order.items}</Typography>
                              <Typography variant="body2" color="text.secondary">{formatINR(order.total_amount || order.total)}</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Chip
                                label={order.status}
                                color={order.status === 'Paid' ? 'success' : 'warning'}
                                icon={order.status === 'Paid' ? <CheckCircle /> : <HourglassEmpty />}
                                size="small"
                              />
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Paper>
                </Grid>
              )}
              {activeTab === "addOrder" && (
                <Grid item xs={12} md={5}>
                  <Paper elevation={4} sx={{ p: 2, borderRadius: 3, mb: 3 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Add color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6" fontWeight={600}>Add New Order</Typography>
                    </Box>
                    <Box component="form" noValidate autoComplete="off" onSubmit={handleAddOrder}>
                      <TextField label="Table" fullWidth margin="dense" size="small" value={newOrder.table_number} onChange={e => setNewOrder({ ...newOrder, table_number: e.target.value })} />
                      <TextField label="Items" fullWidth margin="dense" size="small" value={newOrder.items} onChange={e => setNewOrder({ ...newOrder, items: e.target.value })} />
                      <TextField label="Total" fullWidth margin="dense" size="small" value={newOrder.total_amount} onChange={e => setNewOrder({ ...newOrder, total_amount: e.target.value })} />
                      <TextField label="Customer Name" fullWidth margin="dense" size="small" value={newOrder.customer_name} onChange={e => setNewOrder({ ...newOrder, customer_name: e.target.value })} />
                      <TextField label="Notes" fullWidth margin="dense" size="small" value={newOrder.notes} onChange={e => setNewOrder({ ...newOrder, notes: e.target.value })} />
                      <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2, fontWeight: 600 }}>Add Order</Button>
                    </Box>
                  </Paper>
                </Grid>
              )}
              {activeTab === "payments" && (
                <Grid item xs={12} md={5}>
                  {/* Payment Processing */}
                  <Paper elevation={4} sx={{ p: 2, borderRadius: 3 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Payment color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6" fontWeight={600}>Payment Processing</Typography>
                    </Box>
                    <Box component="form" noValidate autoComplete="off" onSubmit={handlePayment}>
                      <Autocomplete
                        options={orders.map(order => order.table_number)}
                        getOptionLabel={option => `Table ${option}`}
                        value={paymentData.table_number || ''}
                        onChange={(e, value) => {
                          const order = orders.find(o => o.table_number === value);
                          setPaymentData({
                            ...paymentData,
                            table_number: value,
                            amount: order ? order.total_amount : '' // auto-fill with price/rate
                          });
                        }}
                        renderInput={(params) => (
                          <TextField {...params} label="Table Name" fullWidth margin="dense" size="small" />
                        )}
                        sx={{ mb: 1 }}
                      />
                      <TextField 
                        label="Number of Items" 
                        fullWidth 
                        margin="dense" 
                        size="small" 
                        value={paymentData.amount} 
                        onChange={e => setPaymentData({ ...paymentData, amount: e.target.value })} 
                        InputProps={{ readOnly: true }}
                        onDoubleClick={e => e.target.readOnly = false}
                      />
                      <TextField label="Payment Method" fullWidth margin="dense" size="small" value={paymentData.payment_method} onChange={e => setPaymentData({ ...paymentData, payment_method: e.target.value })} />
                      <Button type="submit" variant="contained" color="success" fullWidth sx={{ mt: 2, fontWeight: 600 }}>Process Payment</Button>
                    </Box>
                  </Paper>
                </Grid>
              )}
              {activeTab === "summary" && (
                <Grid item xs={12}>
                  {/* Summary */}
                  <Paper elevation={4} sx={{ p: 2, borderRadius: 3, mt: 2, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap', bgcolor: '#e3f2fd' }}>
                    <Summarize color="primary" sx={{ fontSize: 40 }} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>Total Orders</Typography>
                      <Typography variant="h5" color="primary" fontWeight={700}>{dashboardStats.total_orders}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>Total Sales</Typography>
                      <Typography variant="h5" color="success.main" fontWeight={700}>{formatINR(dashboardStats.total_sales)}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>Pending Payments</Typography>
                      <Typography variant="h5" color="warning.main" fontWeight={700}>{dashboardStats.pending_payments}</Typography>
                    </Box>
                  </Paper>
                </Grid>
              )}
              {activeTab === "settings" && (
                <Grid item xs={12}>
                  <Paper elevation={6} sx={{ p: { xs: 2, sm: 6 }, borderRadius: 4, textAlign: 'center', bgcolor: '#fff', mb: 4 }}>
                    <Settings color="primary" sx={{ fontSize: 48, mb: 2 }} />
                    <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
                      Settings
                    </Typography>
                    {isLoggedIn ? (
                      <Button variant="contained" color="error" startIcon={<Logout />} sx={{ mt: 2, px: 4, py: 1.5, fontWeight: 600 }} onClick={handleLogout}>
                        Log Out
                      </Button>
                    ) : (
                      <Button variant="contained" color="primary" startIcon={<Login />} sx={{ mt: 2, px: 4, py: 1.5, fontWeight: 600 }} onClick={handleLogin}>
                        Log In
                      </Button>
                    )}
                  </Paper>
                </Grid>
              )}
              {showLogin && !isLoggedIn && (
                <Grid item xs={12}>
                  <Paper elevation={6} sx={{ p: { xs: 2, sm: 6 }, borderRadius: 4, textAlign: 'center', bgcolor: '#e3f2fd', mb: 4 }}>
                    <Login color="primary" sx={{ fontSize: 48, mb: 2 }} />
                    <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
                      Please Log In
                    </Typography>
                    <Button variant="contained" color="primary" startIcon={<Login />} sx={{ mt: 2, px: 4, py: 1.5, fontWeight: 600 }} onClick={handleLogin}>
                      Log In
                    </Button>
                  </Paper>
                </Grid>
              )}
              {/* Fallback if no tab matches */}
              {!["orders","addOrder","payments","summary"].includes(activeTab) && (
                <Grid item xs={12}>
                  <Typography color="error">No content available. Please select a tab.</Typography>
                </Grid>
              )}
            </Grid>
          </Container>
          {/* Floating Action Button for Add Order */}
          <Fab color="secondary" aria-label="add" sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1201 }} onClick={() => window.location.reload()}>
            <Add />
          </Fab>
        </>
      </Box>
      {snackbar.open && (
        <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1300, bgcolor: 'white', p: 2, borderRadius: 2, boxShadow: 3 }}>
          <Typography color={snackbar.severity === 'error' ? 'error' : snackbar.severity === 'warning' ? 'warning.main' : 'success.main'}>
            {snackbar.message}
          </Typography>
        </Box>
      )}
      {/* Bill Summary Printout */}
      {billSummary && (
        <Box className="print-bill" sx={{ position: 'fixed', top: 80, right: 24, zIndex: 1400, bgcolor: 'white', p: 3, borderRadius: 3, boxShadow: 4, minWidth: 350, maxWidth: 400 }}>
          <Typography variant="h5" fontWeight={700} color="primary" gutterBottom align="center">Restaurant Bill</Typography>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ mb: 2 }}>
            <Typography align="center" fontWeight={600}>Thank you for dining with us!</Typography>
          </Box>
          <Typography><b>Table:</b> {billSummary.table_number}</Typography>
          <Typography><b>Customer:</b> {billSummary.customer_name}</Typography>
          <Typography><b>Items:</b> {billSummary.items}</Typography>
          <Typography><b>Total Amount:</b> {formatINR(Number(billSummary.total_amount))}</Typography>
          <Typography><b>Payment Method:</b> {billSummary.payment_method}</Typography>
          <Typography><b>Status:</b> {billSummary.status}</Typography>
          <Typography><b>Time:</b> {billSummary.time}</Typography>
          <Divider sx={{ my: 2 }} />
          <Typography align="center" variant="body2" color="text.secondary">For feedback or queries, contact us at the counter.</Typography>
          <Box className="bill-actions">
            <Button variant="contained" color="primary" sx={{ mt: 2, fontWeight: 600 }} onClick={() => window.print()} fullWidth>
              Print Bill
            </Button>
            <Button variant="text" color="error" sx={{ mt: 1 }} onClick={handleCloseBill} fullWidth>
              Close
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default App
