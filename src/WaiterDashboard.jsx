import React from "react";
import { AppBar, Toolbar, Typography, Container, Paper, Button, Box, List, ListItem, ListItemText, TextField, Divider } from "@mui/material";

function WaiterDashboard() {
  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">Waiter Dashboard</Typography>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h5" gutterBottom>
            Assigned Tables
          </Typography>
          {/* Dummy list of tables */}
          <List>
            <ListItem>
              <ListItemText primary="Table 1" secondary="Order: 2x Burger, 1x Coke" />
              <Button variant="contained" color="primary">Mark Served</Button>
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemText primary="Table 2" secondary="Order: 1x Pizza, 2x Lemonade" />
              <Button variant="contained" color="primary">Mark Served</Button>
            </ListItem>
          </List>
        </Paper>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            Add Service Note
          </Typography>
          <TextField label="Table Number" fullWidth sx={{ mb: 2 }} />
          <TextField label="Note" fullWidth multiline rows={2} sx={{ mb: 2 }} />
          <Button variant="contained" color="secondary">Submit Note</Button>
        </Paper>
      </Container>
    </Box>
  );
}

export default WaiterDashboard;
