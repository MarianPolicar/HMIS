import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { GitBranch, ArrowRight, Filter, Combine, Split } from 'lucide-react';

export function IntegrationFlow() {
  const patterns = [
    {
      name: 'Message Router',
      icon: '🔀',
      description: 'Routes messages to different channels based on message content or type',
      implementation: 'Event bus routes events to appropriate service handlers based on event type',
      example: {
        scenario: 'Patient Admission Flow',
        steps: [
          'Patient admitted → PatientAdmitted event published',
          'Event Router analyzes event type',
          'Routes to: Billing Service (create bill), EMR Service (create record), Doctor Assignment (notify)',
          'Each service processes independently'
        ],
        code: `// Event Router Implementation
class EventRouter {
  private handlers: Map<string, EventHandler[]>;

  route(event: DomainEvent) {
    const eventType = event.type;
    const handlers = this.handlers.get(eventType) || [];
    
    handlers.forEach(handler => {
      handler.handle(event).catch(err => 
        this.logError(err, event)
      );
    });
  }
}

// Usage
eventRouter.registerHandler('PatientAdmitted', [
  billingServiceHandler,
  emrServiceHandler,
  doctorAssignmentHandler
]);`
      },
      benefits: ['Loose coupling', 'Easy to add new handlers', 'Parallel processing']
    },
    {
      name: 'Message Transformation',
      icon: '🔄',
      description: 'Converts message from one format to another to enable communication between services',
      implementation: 'Transforms external API responses and internal events to standardized format',
      example: {
        scenario: 'Insurance Claim Submission',
        steps: [
          'Billing service generates internal bill format',
          'Transformer converts to insurance provider format (HL7/FHIR)',
          'External API receives standardized format',
          'Response transformed back to internal format'
        ],
        code: `// Message Transformer
interface InsuranceClaim {
  providerId: string;
  patientInfo: HL7Patient;
  services: HL7Service[];
  totalAmount: number;
}

class BillToInsuranceTransformer {
  transform(bill: Bill): InsuranceClaim {
    return {
      providerId: bill.insuranceProvider.externalId,
      patientInfo: this.toHL7Patient(bill.patient),
      services: bill.items.map(item => 
        this.toHL7Service(item)
      ),
      totalAmount: bill.totalAmount
    };
  }

  toHL7Patient(patient: Patient): HL7Patient {
    // Transform internal patient to HL7 format
  }
}

// Usage
const transformer = new BillToInsuranceTransformer();
const claim = transformer.transform(bill);
await insuranceAPI.submitClaim(claim);`
      },
      benefits: ['Protocol independence', 'Reusable transformations', 'Version compatibility']
    },
    {
      name: 'Aggregator Pattern',
      icon: '⚡',
      description: 'Combines multiple messages into a single message for comprehensive view',
      implementation: 'EMR service aggregates data from multiple services to create complete patient view',
      example: {
        scenario: 'Complete Patient Medical Record',
        steps: [
          'Request for patient EMR received',
          'Parallel requests to: Demographics, Lab Results, Prescriptions, Diagnoses, Vital Signs',
          'Aggregator collects all responses',
          'Combines into comprehensive EMR document'
        ],
        code: `// Aggregator Pattern
class PatientEMRAggregator {
  async aggregatePatientData(patientId: string): Promise<CompleteEMR> {
    // Parallel requests to multiple services
    const [
      demographics,
      labResults,
      prescriptions,
      diagnoses,
      vitalSigns,
      admissions
    ] = await Promise.all([
      this.patientService.getDemographics(patientId),
      this.labService.getResults(patientId),
      this.pharmacyService.getPrescriptions(patientId),
      this.emrService.getDiagnoses(patientId),
      this.emrService.getVitalSigns(patientId),
      this.admissionService.getHistory(patientId)
    ]);

    // Aggregate into complete view
    return {
      patient: demographics,
      medicalHistory: {
        labResults,
        prescriptions,
        diagnoses,
        vitalSigns
      },
      admissionHistory: admissions,
      generatedAt: new Date()
    };
  }
}

// Usage
const emr = await aggregator.aggregatePatientData('P12345');`
      },
      benefits: ['Complete data view', 'Parallel execution', 'Single response']
    },
    {
      name: 'Content-Based Router (Filter)',
      icon: '🔍',
      description: 'Routes messages based on content criteria and filters out irrelevant messages',
      implementation: 'Filters and routes lab results based on criticality and assigned doctor',
      example: {
        scenario: 'Critical Lab Results Routing',
        steps: [
          'Lab result entered into system',
          'Content Filter checks result values',
          'If critical (e.g., glucose > 400): Route to Emergency + Assigned Doctor + Patient',
          'If normal: Route only to Assigned Doctor',
          'If abnormal but not critical: Route to Assigned Doctor + Schedule follow-up'
        ],
        code: `// Content-Based Router
class LabResultRouter {
  route(result: LabResult) {
    const isCritical = this.assessCriticality(result);
    const recipients = this.determineRecipients(result, isCritical);
    
    recipients.forEach(recipient => {
      this.notify(recipient, result, isCritical);
    });
  }

  private assessCriticality(result: LabResult): boolean {
    const criticalRanges = {
      glucose: { min: 60, max: 400 },
      hemoglobin: { min: 7, max: 20 },
      // ... other critical ranges
    };

    const range = criticalRanges[result.testType];
    return result.value < range.min || result.value > range.max;
  }

  private determineRecipients(
    result: LabResult, 
    isCritical: boolean
  ): Recipient[] {
    const recipients = [result.assignedDoctor];
    
    if (isCritical) {
      recipients.push(
        EmergencyDepartment,
        result.patient,
        OnCallDoctor
      );
    } else if (result.isAbnormal) {
      recipients.push(result.patient);
    }
    
    return recipients;
  }
}`
      },
      benefits: ['Priority handling', 'Targeted notifications', 'Reduced noise']
    },
    {
      name: 'Splitter Pattern',
      icon: '✂️',
      description: 'Splits a composite message into individual messages for parallel processing',
      implementation: 'Splits bulk prescription orders into individual dispensing tasks',
      example: {
        scenario: 'Discharge Prescription Processing',
        steps: [
          'Patient discharge initiated with 5 prescriptions',
          'Splitter creates individual dispensing tasks',
          'Each task routed to available pharmacist',
          'Parallel processing of all medications',
          'Aggregator waits for all completions before final discharge'
        ],
        code: `// Splitter Pattern
class PrescriptionSplitter {
  async splitAndProcess(
    prescriptions: Prescription[]
  ): Promise<DispensingResult[]> {
    // Split into individual tasks
    const tasks = prescriptions.map(prescription => 
      this.createDispensingTask(prescription)
    );

    // Publish to task queue for parallel processing
    await Promise.all(
      tasks.map(task => 
        this.taskQueue.publish('pharmacy.dispense', task)
      )
    );

    // Wait for all tasks to complete
    return this.waitForCompletion(tasks.map(t => t.id));
  }

  private createDispensingTask(
    prescription: Prescription
  ): DispensingTask {
    return {
      id: generateId(),
      prescriptionId: prescription.id,
      medicationId: prescription.medicationId,
      quantity: prescription.quantity,
      priority: prescription.priority,
      patientId: prescription.patientId
    };
  }
}

// Pharmacist worker processes individual tasks
class PharmacistWorker {
  async processTask(task: DispensingTask) {
    // Check inventory
    const available = await this.checkInventory(
      task.medicationId, 
      task.quantity
    );
    
    if (available) {
      await this.dispenseMedication(task);
      await this.updateInventory(task);
      this.publishEvent('MedicationDispensed', task);
    } else {
      this.publishEvent('StockInsufficient', task);
    }
  }
}`
      },
      benefits: ['Parallel processing', 'Better resource utilization', 'Faster completion']
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="size-6 text-purple-500" />
            Enterprise Integration Patterns
          </CardTitle>
          <CardDescription>
            Implementation of 5 enterprise integration patterns for loose coupling and scalability
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <h4 className="mb-2">Integration Architecture</h4>
            <p className="text-sm text-muted-foreground">
              The HMIS system implements an event-driven architecture with an internal event bus. Services publish domain events 
              and subscribe to events from other services. This enables loose coupling, parallel processing, and easy addition of 
              new features without modifying existing services.
            </p>
          </div>

          {/* Integration Flow Diagram */}
          <Card className="mb-6 bg-gradient-to-br from-gray-50 to-gray-100">
            <CardHeader>
              <CardTitle className="text-lg">Integration Flow Example: Patient Admission</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Flow */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">
                    Patient Service<br />Admission
                  </div>
                  <ArrowRight className="size-5 text-gray-400" />
                  <div className="px-4 py-2 bg-purple-500 text-white rounded-lg text-sm">
                    Event Bus<br />PatientAdmitted
                  </div>
                  <ArrowRight className="size-5 text-gray-400" />
                  <div className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm">
                    Message<br />Router
                  </div>
                </div>

                <div className="flex items-start gap-3 pl-8">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-0.5 bg-gray-300"></div>
                    <Split className="size-6 text-purple-500" />
                    <div className="h-8 w-0.5 bg-gray-300"></div>
                  </div>
                  <div className="text-sm text-muted-foreground pt-2">Splitter</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pl-8">
                  <div className="p-3 bg-white border-2 border-blue-300 rounded-lg">
                    <div className="text-sm mb-1">📋 EMR Service</div>
                    <div className="text-xs text-muted-foreground">Create medical record</div>
                  </div>
                  <div className="p-3 bg-white border-2 border-green-300 rounded-lg">
                    <div className="text-sm mb-1">💰 Billing Service</div>
                    <div className="text-xs text-muted-foreground">Generate admission bill</div>
                  </div>
                  <div className="p-3 bg-white border-2 border-orange-300 rounded-lg">
                    <div className="text-sm mb-1">⚕️ Doctor Service</div>
                    <div className="text-xs text-muted-foreground">Assign doctor & notify</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 pl-8 mt-4">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-0.5 bg-gray-300"></div>
                    <Combine className="size-6 text-green-500" />
                  </div>
                  <div className="text-sm text-muted-foreground pt-2">Aggregator (if needed)</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Patterns Detail */}
          <div className="space-y-6">
            {patterns.map((pattern, idx) => (
              <Card key={idx} className="border-l-4 border-l-purple-500">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{pattern.icon}</div>
                      <div>
                        <CardTitle className="text-lg">{pattern.name}</CardTitle>
                        <CardDescription className="mt-1">{pattern.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Implementation */}
                  <div>
                    <h4 className="mb-2">🎯 HMIS Implementation</h4>
                    <p className="text-sm text-muted-foreground">{pattern.implementation}</p>
                  </div>

                  {/* Example */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="mb-3">📖 Example: {pattern.example.scenario}</h4>
                    <div className="space-y-2 mb-4">
                      {pattern.example.steps.map((step, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <div className="px-2 py-1 bg-blue-200 text-blue-800 rounded text-xs min-w-[24px] text-center">
                            {i + 1}
                          </div>
                          <div className="text-sm text-muted-foreground pt-0.5">{step}</div>
                        </div>
                      ))}
                    </div>

                    {/* Code Example */}
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                      <pre className="text-xs font-mono whitespace-pre-wrap">
                        {pattern.example.code}
                      </pre>
                    </div>
                  </div>

                  {/* Benefits */}
                  <div>
                    <h4 className="mb-2">✅ Benefits</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {pattern.benefits.map((benefit, i) => (
                        <div key={i} className="px-3 py-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                          {benefit}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Event Bus Implementation */}
          <Card className="mt-6 bg-gradient-to-br from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="text-lg">🚌 Event Bus Implementation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                <pre className="text-xs font-mono whitespace-pre-wrap">
{`// Central Event Bus
class EventBus {
  private static instance: EventBus;
  private subscribers: Map<string, EventHandler[]> = new Map();
  private eventStore: EventStore;

  // Publish event to all subscribers
  async publish(event: DomainEvent): Promise<void> {
    // Store event for audit trail
    await this.eventStore.save(event);
    
    // Get all subscribers for this event type
    const handlers = this.subscribers.get(event.type) || [];
    
    // Execute handlers in parallel
    await Promise.allSettled(
      handlers.map(handler => 
        this.executeHandler(handler, event)
      )
    );
    
    // Log event metrics
    this.metrics.recordEvent(event.type);
  }

  // Subscribe to event type
  subscribe(eventType: string, handler: EventHandler): void {
    const handlers = this.subscribers.get(eventType) || [];
    handlers.push(handler);
    this.subscribers.set(eventType, handlers);
  }

  private async executeHandler(
    handler: EventHandler, 
    event: DomainEvent
  ): Promise<void> {
    try {
      await handler.handle(event);
    } catch (error) {
      // Log error but don't fail other handlers
      this.logger.error(\`Handler failed for \${event.type}\`, error);
      // Optionally: push to dead letter queue for retry
      await this.deadLetterQueue.push(event, handler);
    }
  }
}

// Domain Event Interface
interface DomainEvent {
  id: string;
  type: string;
  aggregateId: string;
  payload: any;
  metadata: {
    timestamp: Date;
    userId: string;
    correlationId: string;
  };
}

// Usage Example
const eventBus = EventBus.getInstance();

// Subscribe
eventBus.subscribe('PatientAdmitted', billingService);
eventBus.subscribe('PatientAdmitted', emrService);
eventBus.subscribe('PatientAdmitted', doctorService);

// Publish
await eventBus.publish({
  id: generateId(),
  type: 'PatientAdmitted',
  aggregateId: patientId,
  payload: { patientId, roomNumber, admissionTime },
  metadata: {
    timestamp: new Date(),
    userId: currentUser.id,
    correlationId: requestId
  }
});`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
