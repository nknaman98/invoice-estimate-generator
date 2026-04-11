import { ICompany } from './company';
import { IPerson } from './person';

export interface IInvoiceRecipient extends IPerson, ICompany {}

export interface IInvoiceSender extends IPerson, ICompany {}

export interface IInvoiceLineItem {
  itemCode?: string;
  location?: string;
  description: string;
  width?: string;
  height?: string;
  quantity: string;
  rate: string;
}

export interface IInvoicePaymentInfo {
  accountName?: string;
  accountNumber?: string;
  bankAccount?: string;
}

export type DocumentType = 'invoice' | 'quotation';

export interface IInvoice {
  fileName?: string;
  documentType?: DocumentType;
  logo?: string;
  sender: IInvoiceSender;
  recipient: IInvoiceRecipient;
  invoiceNumber: string;
  date: string;
  due?: string;
  items: Array<IInvoiceLineItem>;
  taxRate?: number;
  terms?: string;
  notes?: string;
  footerMessages?: string;
  paymentInfo?: IInvoicePaymentInfo;
}
