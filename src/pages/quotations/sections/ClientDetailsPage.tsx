
import { QuotationData } from '../components/QuotationForm'
import { Label } from '../../../components/ui/label'
import { Input } from '../../../components/ui/input'
import { Textarea } from '../../../components/ui/textarea'

interface ClientDetailsPageProps {
  data: QuotationData
  updateData: (updates: Partial<QuotationData>) => void
}

export function ClientDetailsPage({ data, updateData }: ClientDetailsPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-4">Client Details & Quotation</h2>
        <p className="text-muted-foreground">
          Enter the basic client information and main quotation details for Page 1.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={data.date ? (() => {
                const parts = data.date.split('/');
                if (parts.length === 3) {
                  const [day, month, year] = parts;
                  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
                }
                return new Date().toISOString().split('T')[0];
              })() : new Date().toISOString().split('T')[0]}
              onChange={(e) => {
                if (e.target.value) {
                  const date = new Date(e.target.value);
                  updateData({ date: date.toLocaleDateString('en-GB') });
                }
              }}
              data-testid="input-date"
            />
          </div>

          <div>
            <Label htmlFor="clientName">Client Name</Label>
            <Input
              id="clientName"
              placeholder="Mr. Client Name"
              value={data.clientName}
              onChange={(e) => updateData({ clientName: e.target.value })}
              data-testid="input-client-name"
            />
          </div>

          <div>
            <Label htmlFor="clientAddress">Client Address</Label>
            <Textarea
              id="clientAddress"
              placeholder="Client Address"
              value={data.clientAddress}
              onChange={(e) => updateData({ clientAddress: e.target.value })}
              data-testid="input-client-address"
              rows={3}
            />
          </div>
            <div>
            <Label htmlFor="clientEmail">Client Email</Label>
            <Input
              id="clientEmail"
              placeholder="client@example.com"
              value={data.clientEmail}
              onChange={(e) => updateData({ clientEmail: e.target.value })}
              data-testid="input-client-name"
            />
          </div>

          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              placeholder="QUOTATION FOR PROJECT"
              value={data.subject}
              onChange={(e) => updateData({ subject: e.target.value })}
              data-testid="input-subject"
            />
          </div>

          <div>
            <Label htmlFor="projectName">Project Name</Label>
            <Input
              id="projectName"
              placeholder="Project Name"
              value={data.projectName}
              onChange={(e) => updateData({ projectName: e.target.value })}
              data-testid="input-project-name"
            />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Project description and service details"
              value={data.description}
              onChange={(e) => updateData({ description: e.target.value })}
              data-testid="input-description"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="unit">Unit</Label>
              <Input
                id="unit"
                placeholder="sqmtr"
                value={data.unit}
                onChange={(e) => updateData({ unit: e.target.value })}
                data-testid="input-unit"
              />
            </div>

            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                placeholder="0"
                value={data.quantity || ''}
                onChange={(e) => updateData({ quantity: parseFloat(e.target.value) || 0 })}
                data-testid="input-quantity"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="unitRate">Unit Rate</Label>
              <Input
                id="unitRate"
                type="number"
                placeholder="0"
                value={data.unitRate || ''}
                onChange={(e) => updateData({ unitRate: parseFloat(e.target.value) || 0 })}
                data-testid="input-unit-rate"
              />
            </div>

            <div>
              <Label htmlFor="igstPercent">IGST %</Label>
              <Input
                id="igstPercent"
                type="number"
                placeholder="18"
                value={data.igstPercent || ''}
                onChange={(e) => updateData({ igstPercent: parseFloat(e.target.value) || 18 })}
                data-testid="input-igst-percent"
              />
            </div>
          </div>

          {/* Calculation Summary */}
          <div className="bg-muted/50 p-4 rounded-lg space-y-2">
            <h3 className="font-semibold">Calculation Summary</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span data-testid="text-subtotal">
                  {((data.quantity || 0) * (data.unitRate || 0)).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>IGST ({data.igstPercent || 18}%):</span>
                <span data-testid="text-igst-amount">
                  {(((data.quantity || 0) * (data.unitRate || 0)) * ((data.igstPercent || 18) / 100)).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between font-semibold border-t pt-1">
                <span>Total:</span>
                <span data-testid="text-total">
                  {(((data.quantity || 0) * (data.unitRate || 0)) * (1 + ((data.igstPercent || 18) / 100))).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}