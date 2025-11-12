import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  Typography,
} from "@mui/material";
import { Close } from "@mui/icons-material";

const ConfirmationDialog = ({
  open,
  onCancel,
  onConfirm,
  message,
  title = "Confirm Action",
}) => {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 2,
          fontFamily: '"Montserrat", sans-serif',
          fontWeight: 600,
          color: "#3A4F5F",
        }}
      >
        {title}
        <IconButton
          size="small"
          onClick={onCancel}
          sx={{
            color: "#666",
            "&:hover": {
              color: "#3A4F5F",
            },
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Typography
          sx={{
            fontFamily: '"Montserrat", sans-serif',
            fontSize: "0.95rem",
            color: "#444",
          }}
        >
          {message}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={onCancel}
          variant="outlined"
          sx={{
            textTransform: "none",
            fontFamily: '"Montserrat", sans-serif',
            fontWeight: 500,
            borderRadius: "8px",
            color: "#666",
            borderColor: "rgba(0, 0, 0, 0.23)",
            "&:hover": {
              borderColor: "#666",
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          sx={{
            textTransform: "none",
            fontFamily: '"Montserrat", sans-serif',
            fontWeight: 500,
            borderRadius: "8px",
            bgcolor: "#2A7BBB",
            "&:hover": {
              bgcolor: "#1e5a8a",
            },
          }}
        >
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
