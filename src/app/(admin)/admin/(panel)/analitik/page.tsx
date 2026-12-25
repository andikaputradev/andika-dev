import type { Metadata } from 'next';
import { EmptyState, PageHeader, Panel } from '@/components/admin/page-header';
import { eventLabels, VITALS_SAMPLE_RATE } from '@/features/measurement/model';
import { loadMeasurement } from '@/lib/list-params';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { DailyChart } from '../../_ui/measurement/daily-chart';
import { DataTable } from '../../_ui/measurement/data-table';
import { MeasurementFilters } from '../../_ui/measurement/measurement-filters';
import { VitalsTable } from '../../_ui/measurement/vitals-table';

export const metadata: Metadata = { title: 'Analitik' };

const number = (value: number) => value.toLocaleString('id-ID');

export default async function MeasurementPage({ searchParams }: PageProps<'/admin/analitik'>) {
  await requireOwner();
  const { hari, kejadian } = await loadMeasurement(searchParams);
  const { measurement, publicSite } = getContainer().services;
  const [overview, services] = await Promise.all([
    measurement.overview(hari),
    publicSite.services(),
  ]);
  const names = new Map(services.map(({ slug, name }) => [slug, name]));
  const eventRows = Object.entries(eventLabels).map(([event, label]) => ({
    key: event,
    cells: [label, number(overview.totals[event as keyof typeof eventLabels])],
  }));
  return (
    <>
      <PageHeader
        title="Analitik"
        description="Hitungan harian dari pengukuran milik sendiri, tanpa kuki dan tanpa data pribadi. Pengunjung yang meminta tidak dilacak tidak ikut terhitung."
      />
      {overview.active ? null : (
        <p className="rounded-lg border-2 border-line-soft bg-surface p-4">
          Pencatatan belum aktif. Pengukuran berjalan setelah mode first-party dipilih dan rahasia
          pembatas laju dipasang.
        </p>
      )}
      <MeasurementFilters />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={eventLabels[kejadian]}>
          <DailyChart
            label={eventLabels[kejadian]}
            days={overview.days.map(({ day, totals }) => ({ day, total: totals[kejadian] }))}
          />
        </Panel>
        <Panel title="Semua kejadian">
          <DataTable
            caption="Jumlah setiap kejadian"
            headings={['Kejadian', 'Jumlah']}
            rows={eventRows}
          />
        </Panel>
        <Panel title="Per layanan">
          {overview.services.length === 0 ? (
            <EmptyState title="Belum ada kunjungan layanan" />
          ) : (
            <>
              <DataTable
                caption="Kunjungan dan klik WhatsApp per layanan"
                headings={['Layanan', 'Kunjungan', 'Lihat harga', 'Klik WhatsApp', 'Rasio']}
                rows={overview.services.map((item) => ({
                  key: item.service,
                  cells: [
                    names.get(item.service) ?? item.service,
                    number(item.visits),
                    number(item.priceViews),
                    number(item.whatsappClicks),
                    item.visits === 0
                      ? 'belum ada'
                      : `${((item.whatsappClicks / item.visits) * 100).toFixed(1).replace('.', ',')}%`,
                  ],
                }))}
              />
              <p className="text-sm text-ink-muted">
                Rasio adalah klik WhatsApp dibagi kunjungan pada halaman layanan yang sama. Satu
                pengunjung dapat terhitung lebih dari sekali.
              </p>
            </>
          )}
        </Panel>
        <Panel title="Sumber klik WhatsApp">
          {overview.sources.length === 0 ? (
            <EmptyState title="Belum ada klik WhatsApp" />
          ) : (
            <DataTable
              caption="Klik WhatsApp per sumber kunjungan"
              headings={['Sumber', 'Klik']}
              rows={overview.sources.map(({ source, total }) => ({
                key: source ?? 'langsung',
                cells: [source ?? 'langsung', number(total)],
              }))}
            />
          )}
        </Panel>
      </div>
      <Panel title="Core Web Vitals pengunjung">
        {overview.vitals.length === 0 ? (
          <EmptyState title="Belum ada sampel">
            Sekitar {VITALS_SAMPLE_RATE * 100} persen kunjungan mengirim LCP, INP, dan CLS.
          </EmptyState>
        ) : (
          <>
            <VitalsTable vitals={overview.vitals} />
            <p className="text-sm text-ink-muted">
              Sasaran: sedikitnya 75 persen sampel berperingkat baik. Dengan sampel sedikit, angka
              ini mudah berubah.
            </p>
          </>
        )}
      </Panel>
    </>
  );
}
