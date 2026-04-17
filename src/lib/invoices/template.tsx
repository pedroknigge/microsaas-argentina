import * as React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  title: { fontSize: 18, fontWeight: "bold" },
  section: { marginBottom: 14 },
  label: { color: "#666", fontSize: 9, textTransform: "uppercase", marginBottom: 2 },
  value: { fontSize: 11 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  table: { marginTop: 10, borderTop: 1, borderColor: "#ddd" },
  tRow: {
    flexDirection: "row",
    borderBottom: 1,
    borderColor: "#eee",
    paddingVertical: 6,
  },
  tCell: { flex: 1 },
  tCellRight: { flex: 1, textAlign: "right" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    borderTop: 1,
    borderColor: "#000",
    paddingTop: 6,
    fontWeight: "bold",
  },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, color: "#999", fontSize: 9 },
});

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  issuer: {
    name: string;
    cuit?: string;
    condicionIva?: string;
    direccion?: string;
  };
  customer: {
    fullName?: string | null;
    email?: string;
    cuit?: string | null;
    razonSocial?: string | null;
    condicionIva?: string | null;
    direccionFiscal?: string | null;
  };
  planName: string;
  netAmount: number;
  ivaAmount: number;
  totalAmount: number;
  currency: string;
  mpPaymentId?: string;
}

function formatARS(centavos: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
  }).format(centavos / 100);
}

export function InvoicePDF({ data }: { data: InvoiceData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Factura {data.invoiceNumber}</Text>
            <Text style={styles.value}>{data.date}</Text>
          </View>
          <View>
            <Text style={styles.label}>Emisor</Text>
            <Text style={styles.value}>{data.issuer.name}</Text>
            {data.issuer.cuit && <Text style={styles.value}>CUIT: {data.issuer.cuit}</Text>}
            {data.issuer.condicionIva && (
              <Text style={styles.value}>{data.issuer.condicionIva}</Text>
            )}
            {data.issuer.direccion && <Text style={styles.value}>{data.issuer.direccion}</Text>}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Cliente</Text>
          <Text style={styles.value}>
            {data.customer.razonSocial || data.customer.fullName || "—"}
          </Text>
          {data.customer.cuit && <Text style={styles.value}>CUIT: {data.customer.cuit}</Text>}
          {data.customer.condicionIva && (
            <Text style={styles.value}>{data.customer.condicionIva}</Text>
          )}
          {data.customer.direccionFiscal && (
            <Text style={styles.value}>{data.customer.direccionFiscal}</Text>
          )}
          {data.customer.email && <Text style={styles.value}>{data.customer.email}</Text>}
        </View>

        <View style={styles.table}>
          <View style={styles.tRow}>
            <Text style={styles.tCell}>Descripción</Text>
            <Text style={styles.tCellRight}>Neto</Text>
            <Text style={styles.tCellRight}>IVA 21%</Text>
            <Text style={styles.tCellRight}>Total</Text>
          </View>
          <View style={styles.tRow}>
            <Text style={styles.tCell}>{data.planName}</Text>
            <Text style={styles.tCellRight}>{formatARS(data.netAmount)}</Text>
            <Text style={styles.tCellRight}>{formatARS(data.ivaAmount)}</Text>
            <Text style={styles.tCellRight}>{formatARS(data.totalAmount)}</Text>
          </View>
        </View>

        <View style={styles.totalRow}>
          <Text>Total</Text>
          <Text>{formatARS(data.totalAmount)}</Text>
        </View>

        {data.mpPaymentId && (
          <Text style={{ ...styles.value, marginTop: 10, color: "#999" }}>
            Pago MercadoPago: {data.mpPaymentId}
          </Text>
        )}

        <Text style={styles.footer}>
          Documento generado automáticamente. Este no es un comprobante fiscal AFIP oficial hasta
          que sea autorizado.
        </Text>
      </Page>
    </Document>
  );
}
