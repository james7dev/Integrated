import React from "react";
import { Box, Typography, Divider } from "@mui/material";
import { Address } from "@kivunova/kivufrontendcommon";

interface AddressDisplayProps {
  address?: Address;
  showTitle?: boolean;
}

const AddressDisplay: React.FC<AddressDisplayProps> = ({
  address,
  showTitle = true
}) => {
  if (!address) {
    return null;
  }

  const hasAnyAddressField =
    address.country ||
    address.province ||
    address.district ||
    address.sector ||
    address.cell ||
    address.village ||
    address.streetAddress;

  if (!hasAnyAddressField) {
    return null;
  }

  return (
    <>
      {showTitle && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" fontWeight={600} mb={1}>
            Address
          </Typography>
        </>
      )}
      {address.country && (
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            Country
          </Typography>
          <Typography variant="body1" fontWeight={500}>
            {address.country}
          </Typography>
        </Box>
      )}
      {address.province && (
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            Province
          </Typography>
          <Typography variant="body1" fontWeight={500}>
            {address.province}
          </Typography>
        </Box>
      )}
      {address.district && (
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            District
          </Typography>
          <Typography variant="body1" fontWeight={500}>
            {address.district}
          </Typography>
        </Box>
      )}
      {address.sector && (
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            Sector
          </Typography>
          <Typography variant="body1" fontWeight={500}>
            {address.sector}
          </Typography>
        </Box>
      )}
      {address.cell && (
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            Cell
          </Typography>
          <Typography variant="body1" fontWeight={500}>
            {address.cell}
          </Typography>
        </Box>
      )}
      {address.village && (
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            Village
          </Typography>
          <Typography variant="body1" fontWeight={500}>
            {address.village}
          </Typography>
        </Box>
      )}
      {address.streetAddress && (
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            Street Address
          </Typography>
          <Typography variant="body1" fontWeight={500}>
            {address.streetAddress}
          </Typography>
        </Box>
      )}
    </>
  );
};

export default AddressDisplay;
