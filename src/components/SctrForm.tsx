import React from 'react';
import {RotateCcw, Sparkles} from 'lucide-react';
import type {
  FuenteLesionKey,
  IndicacionMedicaKey,
  LesionSufridaKey,
  ParteCuerpoKey,
  SctrFormData,
  TipoAccidenteKey,
  TipoDocumento,
} from '../types/sctr';
import {
  FUENTE_LESION_OPTIONS,
  INDICACION_MEDICA_OPTIONS,
  LESION_SUFRIDA_OPTIONS,
  PARTES_CUERPO_OPTIONS,
  TIPO_ACCIDENTE_OPTIONS,
} from '../types/sctr';
import {
  sanitizeDigits,
  sanitizeMultilineText,
  sanitizeText,
  type ValidationErrors,
} from '../lib/validation';
import {SignaturePad} from './SignaturePad';

interface SctrFormProps {
  data: SctrFormData;
  errors: ValidationErrors;
  onChange: (next: SctrFormData) => void;
  onLoadSample: () => void;
  onReset: () => void;
}

const inputBaseClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 transition-colors';

const labelBaseClass = 'block text-xs font-medium text-slate-700 mb-1';

export const SctrForm: React.FC<SctrFormProps> = ({
  data,
  errors,
  onChange,
  onLoadSample,
  onReset,
}) => {
  const updateField = <K extends keyof SctrFormData>(
    key: K,
    value: SctrFormData[K],
  ) => {
    onChange({...data, [key]: value});
  };

  const toggleNested = <
    K extends
      | 'tiposAccidente'
      | 'fuentesLesion'
      | 'partesCuerpo'
      | 'lesionesSufridas'
      | 'indicacionesMedicas',
    SubK extends keyof SctrFormData[K],
  >(
    group: K,
    subKey: SubK,
  ) => {
    onChange({
      ...data,
      [group]: {
        ...data[group],
        [subKey]: !data[group][subKey],
      },
    });
  };

  const frontParts = PARTES_CUERPO_OPTIONS.filter((p) => p.vista === 'anterior');
  const backParts = PARTES_CUERPO_OPTIONS.filter((p) => p.vista === 'posterior');

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="divide-y divide-slate-200 px-5 sm:px-7 py-5 space-y-6"
      noValidate
    >
      {/* Toolbar & Cabecera Empresa */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold text-slate-900">
              Para ser llenado por la empresa
            </h1>
            <p className="text-xs text-slate-500">
              Los datos ingresados actualizan automáticamente las copias Paciente y Clínica.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0F4C81]" aria-hidden="true" />
              Cargar ejemplo
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Limpiar
            </button>
          </div>
        </div>

        <fieldset className="space-y-1.5">
          <legend className={labelBaseClass}>Tipo de atención</legend>
          <div className="grid grid-cols-2 gap-2.5 max-w-md">
            {(
              [
                {value: 'primera', label: 'Primera atención'},
                {value: 'continuacion', label: 'Continuación de tratamiento'},
              ] as const
            ).map((opt) => {
              const active = data.tipoAtencion === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    updateField('tipoAtencion', active ? '' : opt.value)
                  }
                  className={`min-h-[38px] rounded-md border px-3 py-2 text-xs font-medium text-left transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                    active
                      ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          <div className="sm:col-span-12">
            <label htmlFor="empresa" className={labelBaseClass}>
              Empresa
            </label>
            <input
              id="empresa"
              type="text"
              value={data.empresa}
              onChange={(e) =>
                updateField('empresa', sanitizeText(e.target.value, 120))
              }
              placeholder="Razón social de la empresa"
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="ruc" className={labelBaseClass}>
              RUC
            </label>
            <input
              id="ruc"
              type="text"
              inputMode="numeric"
              value={data.ruc}
              onChange={(e) => updateField('ruc', sanitizeDigits(e.target.value, 11))}
              placeholder="20123456789"
              className={`${inputBaseClass} tabular-nums`}
            />
            {errors.ruc && (
              <p className="mt-1 text-[11px] text-red-600">{errors.ruc}</p>
            )}
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="correo" className={labelBaseClass}>
              Correo electrónico
            </label>
            <input
              id="correo"
              type="email"
              value={data.correo}
              onChange={(e) =>
                updateField('correo', sanitizeText(e.target.value, 80))
              }
              placeholder="sst@empresa.pe"
              className={inputBaseClass}
            />
            {errors.correo && (
              <p className="mt-1 text-[11px] text-red-600">{errors.correo}</p>
            )}
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="telefono" className={labelBaseClass}>
              Teléfono
            </label>
            <input
              id="telefono"
              type="tel"
              value={data.telefono}
              onChange={(e) =>
                updateField('telefono', sanitizeText(e.target.value, 30))
              }
              placeholder="01-4285510"
              className={`${inputBaseClass} tabular-nums`}
            />
          </div>
        </div>
      </section>

      {/* 1. Datos del Paciente */}
      <section className="pt-6 space-y-3.5">
        <h2 className="text-sm font-semibold text-slate-900">
          1. Datos del paciente
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          <div className="sm:col-span-8">
            <label htmlFor="nombresApellidos" className={labelBaseClass}>
              Nombres y apellidos
            </label>
            <input
              id="nombresApellidos"
              type="text"
              value={data.nombresApellidos}
              onChange={(e) =>
                updateField('nombresApellidos', sanitizeText(e.target.value, 120))
              }
              placeholder="Apellidos y nombres completos"
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="fechaNacimiento" className={labelBaseClass}>
              Fecha de nacimiento
            </label>
            <input
              id="fechaNacimiento"
              type="text"
              value={data.fechaNacimiento}
              onChange={(e) =>
                updateField('fechaNacimiento', sanitizeText(e.target.value, 10))
              }
              placeholder="DD/MM/AAAA"
              className={`${inputBaseClass} tabular-nums`}
            />
            {errors.fechaNacimiento && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.fechaNacimiento}
              </p>
            )}
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="tipoDocumento" className={labelBaseClass}>
              Tipo doc.
            </label>
            <select
              id="tipoDocumento"
              value={data.tipoDocumento}
              onChange={(e) =>
                updateField('tipoDocumento', e.target.value as TipoDocumento)
              }
              className={inputBaseClass}
            >
              <option value="DNI">DNI</option>
              <option value="CE">CE</option>
              <option value="PASAPORTE">Pasaporte</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="numeroDocumento" className={labelBaseClass}>
              Número de documento
            </label>
            <input
              id="numeroDocumento"
              type="text"
              value={data.numeroDocumento}
              onChange={(e) =>
                updateField('numeroDocumento', sanitizeText(e.target.value, 15))
              }
              placeholder="45678901"
              className={`${inputBaseClass} tabular-nums`}
            />
            {errors.numeroDocumento && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.numeroDocumento}
              </p>
            )}
          </div>

          <div className="sm:col-span-3">
            <span className={labelBaseClass}>Sexo</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['M', 'F'] as const).map((sex) => {
                const active = data.sexo === sex;
                return (
                  <button
                    key={sex}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateField('sexo', active ? '' : sex)}
                    className={`min-h-[38px] rounded-md border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      active
                        ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {sex}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="edad" className={labelBaseClass}>
              Edad
            </label>
            <input
              id="edad"
              type="text"
              inputMode="numeric"
              value={data.edad}
              onChange={(e) => updateField('edad', sanitizeDigits(e.target.value, 3))}
              placeholder="35"
              className={`${inputBaseClass} tabular-nums`}
            />
            {errors.edad && (
              <p className="mt-1 text-[11px] text-red-600">{errors.edad}</p>
            )}
          </div>

          <div className="sm:col-span-12">
            <label htmlFor="cargoPuesto" className={labelBaseClass}>
              Cargo o puesto de trabajo del paciente
            </label>
            <input
              id="cargoPuesto"
              type="text"
              value={data.cargoPuesto}
              onChange={(e) =>
                updateField('cargoPuesto', sanitizeText(e.target.value, 80))
              }
              placeholder="Ej. Operario de planta"
              className={inputBaseClass}
            />
          </div>
        </div>
      </section>

      {/* 2. Detalle del Accidente */}
      <section className="pt-6 space-y-3.5">
        <h2 className="text-sm font-semibold text-slate-900">
          2. Detalle del accidente o enfermedad profesional
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          <div className="sm:col-span-6">
            <label htmlFor="lugarOcurrencia" className={labelBaseClass}>
              Lugar de ocurrencia
            </label>
            <input
              id="lugarOcurrencia"
              type="text"
              value={data.lugarOcurrencia}
              onChange={(e) =>
                updateField('lugarOcurrencia', sanitizeText(e.target.value, 80))
              }
              placeholder="Área, obra o sede"
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-6">
            <span className={labelBaseClass}>Ubicación respecto a instalaciones</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  {value: 'dentro', label: 'Dentro'},
                  {value: 'fuera', label: 'Fuera'},
                ] as const
              ).map((opt) => {
                const active = data.ubicacionOcurrencia === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      updateField('ubicacionOcurrencia', active ? '' : opt.value)
                    }
                    className={`min-h-[38px] rounded-md border px-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      active
                        ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="fechaAccidente" className={labelBaseClass}>
              Fecha de accidente
            </label>
            <input
              id="fechaAccidente"
              type="text"
              value={data.fechaAccidente}
              onChange={(e) =>
                updateField('fechaAccidente', sanitizeText(e.target.value, 10))
              }
              placeholder="DD/MM/AAAA"
              className={`${inputBaseClass} tabular-nums`}
            />
            {errors.fechaAccidente && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.fechaAccidente}
              </p>
            )}
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="horaAccidente" className={labelBaseClass}>
              Hora de accidente
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="horaAccidente"
                type="text"
                value={data.horaAccidente}
                onChange={(e) =>
                  updateField('horaAccidente', sanitizeText(e.target.value, 5))
                }
                placeholder="09:15"
                className={`${inputBaseClass} tabular-nums`}
              />
              {(['AM', 'PM'] as const).map((t) => {
                const active = data.turnoHora === t;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateField('turnoHora', active ? '' : t)}
                    className={`min-h-[38px] px-2.5 rounded-md border text-xs font-medium shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      active
                        ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {errors.horaAccidente && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.horaAccidente}
              </p>
            )}
          </div>

          <div className="sm:col-span-4">
            <span className={labelBaseClass}>¿En la labor habitual?</span>
            <div className="flex items-center gap-1.5">
              {(['SI', 'NO'] as const).map((val) => {
                const active = data.enLaborHabitual === val;
                return (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      updateField('enLaborHabitual', active ? '' : val)
                    }
                    className={`min-h-[38px] flex-1 rounded-md border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      active
                        ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {val === 'SI' ? 'Sí' : 'No'}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={data.horasExtras}
                onClick={() => updateField('horasExtras', !data.horasExtras)}
                className={`min-h-[38px] px-2.5 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                  data.horasExtras
                    ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Hrs. extras
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Tipo de Accidente */}
      <section className="pt-6 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          3. Tipo de accidente
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TIPO_ACCIDENTE_OPTIONS.map((opt) => {
            const active = data.tiposAccidente[opt.key];
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  toggleNested<'tiposAccidente', TipoAccidenteKey>(
                    'tiposAccidente',
                    opt.key,
                  )
                }
                className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium text-left transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                  active
                    ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <div>
          <label htmlFor="tipoAccidenteOtros" className={labelBaseClass}>
            Otros (especificar)
          </label>
          <input
            id="tipoAccidenteOtros"
            type="text"
            value={data.tipoAccidenteOtros}
            onChange={(e) =>
              updateField('tipoAccidenteOtros', sanitizeText(e.target.value, 120))
            }
            placeholder="Otro tipo de accidente"
            className={inputBaseClass}
          />
        </div>
      </section>

      {/* 4. Fuente o Causa de la Lesión */}
      <section className="pt-6 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          4. Fuente o causa de la lesión
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {FUENTE_LESION_OPTIONS.map((opt) => {
            const active = data.fuentesLesion[opt.key];
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  toggleNested<'fuentesLesion', FuenteLesionKey>(
                    'fuentesLesion',
                    opt.key,
                  )
                }
                className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium text-left transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                  active
                    ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <div>
          <label htmlFor="fuenteLesionOtros" className={labelBaseClass}>
            Otros (especificar)
          </label>
          <input
            id="fuenteLesionOtros"
            type="text"
            value={data.fuenteLesionOtros}
            onChange={(e) =>
              updateField('fuenteLesionOtros', sanitizeText(e.target.value, 120))
            }
            placeholder="Otra fuente o causa"
            className={inputBaseClass}
          />
        </div>
      </section>

      {/* 5. Partes del Cuerpo Afectadas */}
      <section className="pt-6 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            5. Partes del cuerpo afectadas
          </h2>
          <p className="text-xs text-slate-500">
            Las zonas seleccionadas se marcan con un círculo en el diagrama del PDF.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-500 block">
              Vista frontal
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {frontParts.map((part) => {
                const active = data.partesCuerpo[part.key];
                return (
                  <button
                    key={part.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      toggleNested<'partesCuerpo', ParteCuerpoKey>(
                        'partesCuerpo',
                        part.key,
                      )
                    }
                    className={`min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-medium text-left transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      active
                        ? 'border-red-600 bg-red-50 text-red-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {part.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-500 block">
              Vista posterior y extremidades
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {backParts.map((part) => {
                const active = data.partesCuerpo[part.key];
                return (
                  <button
                    key={part.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      toggleNested<'partesCuerpo', ParteCuerpoKey>(
                        'partesCuerpo',
                        part.key,
                      )
                    }
                    className={`min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-medium text-left transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      active
                        ? 'border-red-600 bg-red-50 text-red-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {part.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Lesión o Daño Sufrido */}
      <section className="pt-6 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          6. Lesión o daño sufrido
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LESION_SUFRIDA_OPTIONS.map((opt) => {
            const active = data.lesionesSufridas[opt.key];
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  toggleNested<'lesionesSufridas', LesionSufridaKey>(
                    'lesionesSufridas',
                    opt.key,
                  )
                }
                className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium text-left transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                  active
                    ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <div>
          <label htmlFor="lesionOtros" className={labelBaseClass}>
            Otros (especificar)
          </label>
          <input
            id="lesionOtros"
            type="text"
            value={data.lesionOtros}
            onChange={(e) =>
              updateField('lesionOtros', sanitizeText(e.target.value, 80))
            }
            placeholder="Otra lesión o daño"
            className={inputBaseClass}
          />
        </div>
      </section>

      {/* 7. Descripción y Firma de la Empresa */}
      <section className="pt-6 space-y-3.5">
        <h2 className="text-sm font-semibold text-slate-900">
          7. Descripción de cómo ocurrió el accidente
        </h2>

        <div>
          <label htmlFor="descripcionAccidente" className={labelBaseClass}>
            Relato breve del evento
          </label>
          <textarea
            id="descripcionAccidente"
            rows={4}
            value={data.descripcionAccidente}
            onChange={(e) =>
              updateField(
                'descripcionAccidente',
                sanitizeMultilineText(e.target.value, 750),
              )
            }
            placeholder="Describa las circunstancias, actividad que realizaba y mecanismo de la lesión..."
            className={inputBaseClass}
          />
        </div>

        <SignaturePad
          id="firmaEmpresa"
          label="Firma y sello de la empresa (opcional)"
          value={data.firmaEmpresa}
          onChange={(url) => updateField('firmaEmpresa', url)}
        />
      </section>

      {/* Sección Médico Tratante */}
      <section className="pt-6 space-y-3.5 pb-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Para ser llenado por el médico tratante
          </h2>
          <p className="text-xs text-slate-500">
            Puede dejarse en blanco para llenado posterior en el establecimiento de salud.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          <div className="sm:col-span-8">
            <label htmlFor="establecimientoSalud" className={labelBaseClass}>
              Nombre del establecimiento de salud
            </label>
            <input
              id="establecimientoSalud"
              type="text"
              value={data.establecimientoSalud}
              onChange={(e) =>
                updateField(
                  'establecimientoSalud',
                  sanitizeText(e.target.value, 120),
                )
              }
              placeholder="Clínica o centro médico"
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="fechaAtencion" className={labelBaseClass}>
              Fecha de atención
            </label>
            <input
              id="fechaAtencion"
              type="text"
              value={data.fechaAtencion}
              onChange={(e) =>
                updateField('fechaAtencion', sanitizeText(e.target.value, 10))
              }
              placeholder="DD/MM/AAAA"
              className={`${inputBaseClass} tabular-nums`}
            />
            {errors.fechaAtencion && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.fechaAtencion}
              </p>
            )}
          </div>

          <div className="sm:col-span-8">
            <label htmlFor="nombreMedico" className={labelBaseClass}>
              Nombre del médico tratante
            </label>
            <input
              id="nombreMedico"
              type="text"
              value={data.nombreMedico}
              onChange={(e) =>
                updateField('nombreMedico', sanitizeText(e.target.value, 120))
              }
              placeholder="Dr. / Dra."
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="cmp" className={labelBaseClass}>
              CMP
            </label>
            <input
              id="cmp"
              type="text"
              value={data.cmp}
              onChange={(e) => updateField('cmp', sanitizeText(e.target.value, 20))}
              placeholder="000000"
              className={`${inputBaseClass} tabular-nums`}
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="diagnostico1" className={labelBaseClass}>
              Diagnóstico 1
            </label>
            <input
              id="diagnostico1"
              type="text"
              value={data.diagnostico1}
              onChange={(e) =>
                updateField('diagnostico1', sanitizeText(e.target.value, 80))
              }
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="diagnostico3" className={labelBaseClass}>
              Diagnóstico 3
            </label>
            <input
              id="diagnostico3"
              type="text"
              value={data.diagnostico3}
              onChange={(e) =>
                updateField('diagnostico3', sanitizeText(e.target.value, 80))
              }
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="cie10_1" className={labelBaseClass}>
              CIE 10 (1)
            </label>
            <input
              id="cie10_1"
              type="text"
              value={data.cie10_1}
              onChange={(e) =>
                updateField('cie10_1', sanitizeText(e.target.value, 16))
              }
              placeholder="S61.9"
              className={`${inputBaseClass} tabular-nums`}
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="diagnostico2" className={labelBaseClass}>
              Diagnóstico 2
            </label>
            <input
              id="diagnostico2"
              type="text"
              value={data.diagnostico2}
              onChange={(e) =>
                updateField('diagnostico2', sanitizeText(e.target.value, 80))
              }
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="diagnostico4" className={labelBaseClass}>
              Diagnóstico 4
            </label>
            <input
              id="diagnostico4"
              type="text"
              value={data.diagnostico4}
              onChange={(e) =>
                updateField('diagnostico4', sanitizeText(e.target.value, 80))
              }
              className={inputBaseClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="cie10_2" className={labelBaseClass}>
              CIE 10 (2)
            </label>
            <input
              id="cie10_2"
              type="text"
              value={data.cie10_2}
              onChange={(e) =>
                updateField('cie10_2', sanitizeText(e.target.value, 16))
              }
              placeholder="S60.0"
              className={`${inputBaseClass} tabular-nums`}
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className={labelBaseClass}>
            Indicación médica y/o procedimiento realizado
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {INDICACION_MEDICA_OPTIONS.map((opt) => {
              const active = data.indicacionesMedicas[opt.key];
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    toggleNested<'indicacionesMedicas', IndicacionMedicaKey>(
                      'indicacionesMedicas',
                      opt.key,
                    )
                  }
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium text-left transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                    active
                      ? 'border-[#0F4C81] bg-[#0F4C81]/8 text-[#0F4C81]'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <SignaturePad
          id="firmaMedico"
          label="Firma y sello del médico tratante (opcional)"
          value={data.firmaMedico}
          onChange={(url) => updateField('firmaMedico', url)}
        />
      </section>
    </form>
  );
};
