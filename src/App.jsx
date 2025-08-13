import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, Container, Grid, Paper, Button, Box, List, ListItem, ListItemText, TextField, Divider, Drawer, ListItemIcon, Chip, Fab, useMediaQuery, IconButton, Avatar, Card, CardContent, LinearProgress, Badge, Tooltip, Switch, FormControlLabel, Slider, Tabs, Tab, Alert, Snackbar, CircularProgress
} from '@mui/material';
import { 
  Restaurant, Add, Payment, ListAlt, Summarize, Menu as MenuIcon, CheckCircle, HourglassEmpty, 
  TrendingUp, People, AttachMoney, ShoppingCart, Notifications, Settings, Dashboard, 
  Receipt, LocalShipping, Visibility, VisibilityOff, Refresh
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import apiService from './api';
import './App.css';

function App() {
  // State management
  const [orders, setOrders] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    total_sales: 0,
    total_orders: 0,
    completed_orders: 0,
    pending_orders: 0,
    average_rating: 0,
    today_sales: 0,
    today_orders: 0
  });
  const [newOrder, setNewOrder] = useState({ table_number: '', items: '', total_amount: '', customer_name: 'Anonymous', notes: '' });
  const [paymentData, setPaymentData] = useState({ order_id: '', amount: '', payment_method: 'Cash' });
  const [activeTab, setActiveTab] = useState(0);
  const [showNotifications, setShowNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Enhanced sidebar navigation items
  const navItems = [
    { text: 'Dashboard', icon: <Dashboard />, active: true },
    { text: 'Orders', icon: <ListAlt /> },
    { text: 'Add Order', icon: <Add /> },
    { text: 'Payments', icon: <Payment /> },
    { text: 'Analytics', icon: <TrendingUp /> },
    { text: 'Customers', icon: <People /> },
    { text: 'Settings', icon: <Settings /> },
  ];

  // Load data from API
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Check API connection
      await apiService.healthCheck();
      setApiConnected(true);
      
      // Load orders and stats
      const [ordersData, statsData] = await Promise.all([
        apiService.getOrders(),
        apiService.getDashboardStats()
      ]);
      
      setOrders(ordersData);
      setDashboardStats(statsData);
    } catch (error) {
      console.error('Failed to load data:', error);
      setSnackbar({
        open: true,
        message: 'Failed to connect to backend API. Please check if the server is running.',
        severity: 'error'
      });
      setApiConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOrder = async () => {
    if (newOrder.table_number && newOrder.items && newOrder.total_amount) {
      try {
        const orderData = {
          table_number: newOrder.table_number,
          items: newOrder.items,
          total_amount: parseFloat(newOrder.total_amount),
          customer_name: newOrder.customer_name,
          notes: newOrder.notes || null
        };
        
        const createdOrder = await apiService.createOrder(orderData);
        setOrders([...orders, createdOrder]);
        setNewOrder({ table_number: '', items: '', total_amount: '', customer_name: 'Anonymous', notes: '' });
        
        // Refresh stats
        const updatedStats = await apiService.getDashboardStats();
        setDashboardStats(updatedStats);
        
        setSnackbar({ open: true, message: 'Order added successfully!', severity: 'success' });
      } catch (error) {
        setSnackbar({ open: true, message: 'Failed to add order. Please try again.', severity: 'error' });
      }
    } else {
      setSnackbar({ open: true, message: 'Please fill in all required fields.', severity: 'warning' });
    }
  };

  const handlePayment = async () => {
    if (paymentData.order_id && paymentData.amount) {
      try {
        const paymentDataToSend = {
          order_id: parseInt(paymentData.order_id),
          amount: parseFloat(paymentData.amount),
          payment_method: paymentData.payment_method
        };
        
        await apiService.createPayment(paymentDataToSend);
        
        // Refresh orders and stats
        const [updatedOrders, updatedStats] = await Promise.all([
          apiService.getOrders(),
          apiService.getDashboardStats()
        ]);
        
        setOrders(updatedOrders);
        setDashboardStats(updatedStats);
        setPaymentData({ order_id: '', amount: '', payment_method: 'Cash' });
        
        setSnackbar({ open: true, message: 'Payment processed successfully!', severity: 'success' });
      } catch (error) {
        setSnackbar({ open: true, message: 'Failed to process payment. Please check the order ID.', severity: 'error' });
      }
    } else {
      setSnackbar({ open: true, message: 'Please fill in all required fields.', severity: 'warning' });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'success';
      case 'Pending': return 'warning';
      case 'Cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Paid': return <CheckCircle />;
      case 'Pending': return <HourglassEmpty />;
      case 'Cancelled': return <VisibilityOff />;
      default: return <HourglassEmpty />;
    }
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        bgcolor: darkMode ? '#121212' : '#f8fafc'
      }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ 
      flexGrow: 1, 
      bgcolor: darkMode ? '#121212' : '#f8fafc', 
      minHeight: '100vh',
      background: darkMode 
        ? 'linear-gradient(135deg, #121212 0%, #1e1e1e 100%)'
        : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
    }}>
      {/* Enhanced AppBar */}
      <AppBar 
        position="fixed" 
        color="primary" 
        sx={{ 
          zIndex: theme.zIndex.drawer + 1,
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
          boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)'
        }}
      >
        <Toolbar>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Restaurant sx={{ mr: 1, fontSize: 28 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700, fontSize: '1.4rem' }}>
            Cashier Dashboard
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Tooltip title="API Status">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ 
                  width: 8, 
                  height: 8, 
                  borderRadius: '50%', 
                  bgcolor: apiConnected ? 'success.main' : 'error.main' 
                }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  {apiConnected ? 'Connected' : 'Disconnected'}
                </Typography>
              </Box>
            </Tooltip>
            <Tooltip title="Notifications">
              <Badge badgeContent={3} color="error">
                <IconButton color="inherit">
                  <Notifications />
                </IconButton>
              </Badge>
            </Tooltip>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 35, height: 35 }}>
              <People />
            </Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Enhanced Sidebar Drawer */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? drawerOpen : true}
        onClose={() => setDrawerOpen(false)}
        sx={{
          width: 250,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 250,
            boxSizing: 'border-box',
            background: 'linear-gradient(180deg, #1976d2 0%, #1565c0 100%)',
            color: '#fff',
            border: 'none',
          },
          display: { xs: 'block', sm: 'block' },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', py: 2 }}>
          <List>
            {navItems.map((item, idx) => (
              <ListItem 
                button 
                key={item.text} 
                sx={{ 
                  color: '#fff',
                  mx: 1,
                  mb: 0.5,
                  borderRadius: 2,
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.1)',
                    transform: 'translateX(5px)',
                    transition: 'all 0.3s ease'
                  },
                  ...(item.active && {
                    bgcolor: 'rgba(255,255,255,0.2)',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.25)'
                    }
                  })
                }}
              >
                <ListItemIcon sx={{ color: '#fff', minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  sx={{ 
                    '& .MuiListItemText-primary': {
                      fontWeight: item.active ? 600 : 400,
                      fontSize: '0.95rem'
                    }
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ ml: { sm: 31, xs: 0 }, pt: 10, px: 2, transition: 'margin 0.3s' }}>
        <Container maxWidth="xl">
          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
                transition: 'transform 0.3s ease',
                '&:hover': { transform: 'translateY(-5px)' }
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight={700}>${dashboardStats.total_sales.toFixed(2)}</Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>Total Sales</Typography>
                    </Box>
                    <AttachMoney sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                color: 'white',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(240, 147, 251, 0.3)',
                transition: 'transform 0.3s ease',
                '&:hover': { transform: 'translateY(-5px)' }
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight={700}>{dashboardStats.total_orders}</Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>Total Orders</Typography>
                    </Box>
                    <ShoppingCart sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                color: 'white',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(79, 172, 254, 0.3)',
                transition: 'transform 0.3s ease',
                '&:hover': { transform: 'translateY(-5px)' }
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight={700}>{dashboardStats.completed_orders}</Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>Completed</Typography>
                    </Box>
                    <CheckCircle sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                color: 'white',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(67, 233, 123, 0.3)',
                transition: 'transform 0.3s ease',
                '&:hover': { transform: 'translateY(-5px)' }
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight={700}>{dashboardStats.today_orders}</Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>Today's Orders</Typography>
                    </Box>
                    <TrendingUp sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Sales Progress */}
          <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6" fontWeight={600}>Today's Sales Progress</Typography>
                <Typography variant="h6" color="primary" fontWeight={700}>
                  ${dashboardStats.today_sales.toFixed(2)}
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={dashboardStats.total_sales > 0 ? (dashboardStats.today_sales / dashboardStats.total_sales) * 100 : 0} 
                sx={{ 
                  height: 10, 
                  borderRadius: 5,
                  bgcolor: 'rgba(25, 118, 210, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
                    borderRadius: 5
                  }
                }} 
              />
            </CardContent>
          </Card>

          <Grid container spacing={3}>
            {/* Enhanced Order List */}
            <Grid item xs={12} lg={8}>
              <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                    <Box display="flex" alignItems="center">
                      <ListAlt color="primary" sx={{ mr: 1, fontSize: 28 }} />
                      <Typography variant="h6" fontWeight={600}>Recent Orders</Typography>
                    </Box>
                    <IconButton color="primary" onClick={loadData}>
                      <Refresh />
                    </IconButton>
                  </Box>
                  
                  <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 2 }}>
                    <Tab label="All Orders" />
                    <Tab label="Pending" />
                    <Tab label="Completed" />
                  </Tabs>

                  <Grid container spacing={2}>
                    {orders
                      .filter(order => {
                        if (activeTab === 1) return order.status === 'Pending';
                        if (activeTab === 2) return order.status === 'Paid';
                        return true;
                      })
                      .map(order => (
                      <Grid item xs={12} key={order.id}>
                        <Card sx={{ 
                          p: 2, 
                          borderRadius: 2, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between',
                          bgcolor: order.status === 'Paid' ? '#f0f9ff' : '#fff3e0',
                          border: '1px solid',
                          borderColor: order.status === 'Paid' ? 'success.light' : 'warning.light',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
                          }
                        }}>
                          <Box>
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                              <Typography fontWeight={600} variant="h6">Table {order.table_number}</Typography>
                              <Chip
                                label={order.status}
                                color={getStatusColor(order.status)}
                                icon={getStatusIcon(order.status)}
                                size="small"
                                sx={{ fontWeight: 600 }}
                              />
                            </Box>
                            <Typography variant="body2" color="text.secondary" mb={0.5}>
                              {order.items}
                            </Typography>
                            <Box display="flex" alignItems="center" gap={2}>
                              <Typography variant="body2" color="text.secondary">
                                {formatDateTime(order.order_time)} • {order.customer_name}
                              </Typography>
                              {order.notes && (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  Note: {order.notes}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                          <Box textAlign="right">
                            <Typography variant="h6" fontWeight={700} color="primary">
                              ${order.total_amount.toFixed(2)}
                            </Typography>
                            <Button 
                              variant="outlined" 
                              size="small" 
                              sx={{ mt: 1 }}
                              color={order.status === 'Paid' ? 'success' : 'primary'}
                            >
                              {order.status === 'Paid' ? 'View Receipt' : 'Process Payment'}
                            </Button>
                          </Box>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Enhanced Sidebar */}
            <Grid item xs={12} lg={4}>
              {/* Add New Order */}
              <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={3}>
                    <Add color="primary" sx={{ mr: 1, fontSize: 28 }} />
                    <Typography variant="h6" fontWeight={600}>Add New Order</Typography>
                  </Box>
                  <Box component="form" noValidate autoComplete="off">
                    <TextField 
                      label="Table Number" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      value={newOrder.table_number}
                      onChange={(e) => setNewOrder({...newOrder, table_number: e.target.value})}
                      sx={{ mb: 2 }}
                    />
                    <TextField 
                      label="Items" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      multiline
                      rows={3}
                      value={newOrder.items}
                      onChange={(e) => setNewOrder({...newOrder, items: e.target.value})}
                      sx={{ mb: 2 }}
                    />
                    <TextField 
                      label="Total Amount" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      type="number"
                      value={newOrder.total_amount}
                      onChange={(e) => setNewOrder({...newOrder, total_amount: e.target.value})}
                      sx={{ mb: 2 }}
                    />
                    <TextField 
                      label="Customer Name" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      value={newOrder.customer_name}
                      onChange={(e) => setNewOrder({...newOrder, customer_name: e.target.value})}
                      sx={{ mb: 2 }}
                    />
                    <TextField 
                      label="Notes (Optional)" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      multiline
                      rows={2}
                      value={newOrder.notes}
                      onChange={(e) => setNewOrder({...newOrder, notes: e.target.value})}
                      sx={{ mb: 3 }}
                    />
                    <Button 
                      variant="contained" 
                      color="primary" 
                      fullWidth 
                      onClick={handleAddOrder}
                      sx={{ 
                        fontWeight: 600,
                        py: 1.5,
                        background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #1565c0 0%, #1976d2 100%)'
                        }
                      }}
                    >
                      Add Order
                    </Button>
                  </Box>
                </CardContent>
              </Card>

              {/* Payment Processing */}
              <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={3}>
                    <Payment color="primary" sx={{ mr: 1, fontSize: 28 }} />
                    <Typography variant="h6" fontWeight={600}>Payment Processing</Typography>
                  </Box>
                  <Box component="form" noValidate autoComplete="off">
                    <TextField 
                      label="Order ID" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      type="number"
                      value={paymentData.order_id}
                      onChange={(e) => setPaymentData({...paymentData, order_id: e.target.value})}
                      sx={{ mb: 2 }}
                    />
                    <TextField 
                      label="Amount" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      type="number"
                      value={paymentData.amount}
                      onChange={(e) => setPaymentData({...paymentData, amount: e.target.value})}
                      sx={{ mb: 2 }}
                    />
                    <TextField 
                      label="Payment Method" 
                      fullWidth 
                      margin="dense" 
                      size="small"
                      value={paymentData.payment_method}
                      onChange={(e) => setPaymentData({...paymentData, payment_method: e.target.value})}
                      sx={{ mb: 3 }}
                    />
                    <Button 
                      variant="contained" 
                      color="success" 
                      fullWidth 
                      onClick={handlePayment}
                      sx={{ 
                        fontWeight: 600,
                        py: 1.5,
                        background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)'
                        }
                      }}
                    >
                      Process Payment
                    </Button>
                  </Box>
                </CardContent>
              </Card>

              {/* Settings */}
              <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={3}>
                    <Settings color="primary" sx={{ mr: 1, fontSize: 28 }} />
                    <Typography variant="h6" fontWeight={600}>Settings</Typography>
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={showNotifications} 
                        onChange={(e) => setShowNotifications(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Show Notifications"
                    sx={{ mb: 2 }}
                  />
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={darkMode} 
                        onChange={(e) => setDarkMode(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Dark Mode"
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Sound Volume
                  </Typography>
                  <Slider
                    defaultValue={70}
                    aria-label="Volume"
                    valueLabelDisplay="auto"
                    sx={{ mb: 2 }}
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>

        {/* Enhanced Floating Action Button */}
        <Fab 
          color="secondary" 
          aria-label="add" 
          onClick={loadData}
          sx={{ 
            position: 'fixed', 
            bottom: 24, 
            right: 24, 
            zIndex: 1201,
            background: 'linear-gradient(135deg, #f50057 0%, #ff4081 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #c51162 0%, #f50057 100%)',
              transform: 'scale(1.1)'
            },
            transition: 'all 0.3s ease'
          }}
        >
          <Refresh />
        </Fab>
      </Box>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default App;
